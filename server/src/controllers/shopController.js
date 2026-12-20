import bcrypt from 'bcrypt';
import { prisma } from '../lib/prisma.js';
import { isValidImei } from '../utils/luhn.js';
import { encryptText, hashCnic, normalizeCnic, formatCnic, decryptText } from '../utils/crypto.js';
import { logAudit } from '../utils/audit.js';

// Pakistani CNIC Regex: 5 digits - 7 digits - 1 digit
const CNIC_REGEX = /^\d{5}-\d{7}-\d{1}$/;
// Pakistani Mobile Phone Regex: 03XX-XXXXXXX or 03XXXXXXXXX
const PHONE_REGEX = /^03\d{2}-?\d{7}$/;

/**
 * Standardize phone to 03XX-XXXXXXX format
 */
function formatPhone(phone) {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('03')) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }
  return phone;
}

/**
 * Shop Entry Creation (Silent Police Alerting)
 */
export async function createEntry(req, res) {
  const startTime = Date.now();
  try {
    const shopId = req.user.shopId;
    if (!shopId) {
      return res.status(403).json({ success: false, message: 'User is not linked to any shop.' });
    }

    const {
      imei1,
      imei2,
      brand,
      model,
      color,
      type,
      personName,
      personCnic,
      personPhone,
      price,
      notes
    } = req.body;

    // 1. Validation
    if (!imei1 || !brand || !model || !type || !personName || !personCnic || !personPhone) {
      return res.status(400).json({ success: false, message: 'All required fields must be filled.' });
    }

    const cleanImei1 = imei1.trim();
    if (!isValidImei(cleanImei1)) {
      return res.status(400).json({ success: false, message: 'Invalid IMEI number, please recheck.' });
    }

    let cleanImei2 = null;
    if (imei2 && imei2.trim()) {
      cleanImei2 = imei2.trim();
      if (!isValidImei(cleanImei2)) {
        return res.status(400).json({ success: false, message: 'Invalid secondary IMEI number (IMEI 2), please recheck.' });
      }
    }

    const trimmedCnic = personCnic.trim();
    if (!CNIC_REGEX.test(trimmedCnic)) {
      return res.status(400).json({ success: false, message: 'Invalid CNIC format. Required: XXXXX-XXXXXXX-X' });
    }

    const trimmedPhone = personPhone.trim();
    if (!PHONE_REGEX.test(trimmedPhone)) {
      return res.status(400).json({ success: false, message: 'Invalid Pakistani mobile number. Required: 03XX-XXXXXXX' });
    }

    const validTypes = ['BUY_FROM_PERSON', 'SELL_TO_PERSON', 'NEW_STOCK', 'REPAIR_RECEIVED'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid transaction type.' });
    }

    // 2. Find or create device
    let device = await prisma.device.findFirst({
      where: {
        OR: [
          { imei1: cleanImei1 },
          ...(cleanImei2 ? [{ imei1: cleanImei2 }, { imei2: cleanImei1 }, { imei2: cleanImei2 }] : [{ imei2: cleanImei1 }])
        ]
      }
    });

    if (!device) {
      device = await prisma.device.create({
        data: {
          imei1: cleanImei1,
          imei2: cleanImei2,
          brand: brand.trim(),
          model: model.trim(),
          color: color ? color.trim() : null
        }
      });
    }

    // 3. Encrypt CNIC and generate hash
    const cleanDigitsCnic = normalizeCnic(trimmedCnic);
    const personCnicEncrypted = encryptText(cleanDigitsCnic);
    const personCnicHash = hashCnic(cleanDigitsCnic);
    const formattedPhone = formatPhone(trimmedPhone);

    // 4. Create Transaction
    const transaction = await prisma.transaction.create({
      data: {
        deviceId: device.id,
        shopId,
        enteredByUserId: req.user.id,
        type,
        personName: personName.trim(),
        personCnicEncrypted,
        personCnicHash,
        personPhone: formattedPhone,
        price: price ? parseFloat(price) : null,
        notes: notes ? notes.trim() : null
      },
      include: {
        device: true,
        shop: true,
        enteredBy: { select: { id: true, fullName: true, username: true } }
      }
    });

    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'CREATE_ENTRY',
      entity: 'TRANSACTION',
      entityId: transaction.id,
      req,
      details: {
        shopId,
        deviceImei: cleanImei1,
        type,
        brand,
        model
      }
    });

    // 5. Check against active StolenReports (Silent police alerting)
    const activeStolenReport = await prisma.stolenReport.findFirst({
      where: {
        status: 'ACTIVE',
        OR: [
          { imei1: cleanImei1 },
          { imei2: cleanImei1 },
          ...(cleanImei2 ? [{ imei1: cleanImei2 }, { imei2: cleanImei2 }] : [])
        ]
      }
    });

    let alertCreated = null;

    if (activeStolenReport) {
      // Create High Severity Police Alert
      alertCreated = await prisma.alert.create({
        data: {
          stolenReportId: activeStolenReport.id,
          transactionId: transaction.id,
          shopId,
          severity: 'HIGH',
          status: 'NEW',
          policeNotes: `SILENT HIT: Phone matched stolen report FIR #${activeStolenReport.firNumber}. Shop: ${transaction.shop.shopName} (${transaction.shop.city}).`
        },
        include: {
          stolenReport: true,
          transaction: {
            include: {
              device: true,
              enteredBy: { select: { id: true, fullName: true, username: true } }
            }
          },
          shop: true
        }
      });

      await logAudit({
        userId: req.user.id,
        role: req.user.role,
        action: 'ALERT_TRIGGERED_STOLEN_MATCH',
        entity: 'ALERT',
        entityId: alertCreated.id,
        req,
        details: {
          firNumber: activeStolenReport.firNumber,
          matchedImei: cleanImei1,
          shopName: transaction.shop.shopName
        }
      });

      // Emit live alert to all connected police officers via Socket.io
      const io = req.app.get('io');
      if (io) {
        io.to('police-room').emit('new-alert', {
          id: alertCreated.id,
          severity: 'HIGH',
          status: 'NEW',
          createdAt: alertCreated.createdAt,
          policeNotes: alertCreated.policeNotes,
          firNumber: activeStolenReport.firNumber,
          stolenReport: {
            id: activeStolenReport.id,
            firNumber: activeStolenReport.firNumber,
            policeStation: activeStolenReport.policeStation,
            city: activeStolenReport.city,
            ownerName: activeStolenReport.ownerName,
            ownerPhone: activeStolenReport.ownerPhone,
            dateStolen: activeStolenReport.dateStolen
          },
          device: {
            brand: device.brand,
            model: device.model,
            imei1: cleanImei1,
            imei2: cleanImei2,
            color: device.color
          },
          person: {
            name: transaction.personName,
            cnicFormatted: formatCnic(cleanDigitsCnic),
            phone: transaction.personPhone
          },
          shop: {
            id: transaction.shop.id,
            shopCode: transaction.shop.shopCode,
            shopName: transaction.shop.shopName,
            city: transaction.shop.city,
            area: transaction.shop.area,
            phone: transaction.shop.phone,
            address: transaction.shop.address
          }
        });
      }
    } else {
      // 6. Check for suspicious patterns
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

      // Pattern A: Same CNIC selling 3+ phones within 7 days
      const recentSalesByCnic = await prisma.transaction.count({
        where: {
          personCnicHash,
          type: 'BUY_FROM_PERSON', // Shop buying from person
          createdAt: { gte: sevenDaysAgo }
        }
      });

      // Pattern B: Same IMEI registered at 2 different shops within 30 days
      const distinctShopsForImei = await prisma.transaction.findMany({
        where: {
          deviceId: device.id,
          createdAt: { gte: thirtyDaysAgo }
        },
        select: { shopId: true },
        distinct: ['shopId']
      });

      // Pattern C: Same person/CNIC appearing at 3+ different shops within 7 days
      const distinctShopsForCnic = await prisma.transaction.findMany({
        where: {
          personCnicHash,
          createdAt: { gte: sevenDaysAgo }
        },
        select: { shopId: true },
        distinct: ['shopId']
      });

      let patternReasons = [];
      if (recentSalesByCnic >= 3) {
        patternReasons.push(`CNIC sold ${recentSalesByCnic} phones within 7 days`);
      }
      if (distinctShopsForImei.length >= 2) {
        patternReasons.push(`IMEI appeared across ${distinctShopsForImei.length} distinct shops within 30 days`);
      }
      if (distinctShopsForCnic.length >= 3) {
        patternReasons.push(`Same CNIC registered activity across ${distinctShopsForCnic.length} shops within 7 days`);
      }

      if (patternReasons.length > 0) {
        const suspiciousAlert = await prisma.alert.create({
          data: {
            transactionId: transaction.id,
            shopId,
            severity: 'SUSPICIOUS',
            status: 'NEW',
            policeNotes: `SUSPICIOUS PATTERN DETECTED: ${patternReasons.join('; ')}.`
          },
          include: {
            transaction: {
              include: {
                device: true,
                enteredBy: { select: { id: true, fullName: true, username: true } }
              }
            },
            shop: true
          }
        });

        await logAudit({
          userId: req.user.id,
          role: req.user.role,
          action: 'SUSPICIOUS_PATTERN_FLAGGED',
          entity: 'ALERT',
          entityId: suspiciousAlert.id,
          req,
          details: { reasons: patternReasons }
        });

        const io = req.app.get('io');
        if (io) {
          io.to('police-room').emit('new-alert', {
            id: suspiciousAlert.id,
            severity: 'SUSPICIOUS',
            status: 'NEW',
            createdAt: suspiciousAlert.createdAt,
            policeNotes: suspiciousAlert.policeNotes,
            firNumber: null,
            device: {
              brand: device.brand,
              model: device.model,
              imei1: cleanImei1,
              imei2: cleanImei2,
              color: device.color
            },
            person: {
              name: transaction.personName,
              cnicFormatted: formatCnic(cleanDigitsCnic),
              phone: transaction.personPhone
            },
            shop: {
              id: transaction.shop.id,
              shopCode: transaction.shop.shopCode,
              shopName: transaction.shop.shopName,
              city: transaction.shop.city,
              area: transaction.shop.area,
              phone: transaction.shop.phone,
              address: transaction.shop.address
            }
          });
        }
      }
    }

    // 7. Uniform timing padding to prevent side-channel timing leaks
    const elapsed = Date.now() - startTime;
    if (elapsed < 120) {
      await new Promise((resolve) => setTimeout(resolve, 120 - elapsed));
    }

    // ALWAYS return neutral success message to shop
    return res.status(200).json({
      success: true,
      message: 'Entry saved successfully.',
      entryId: transaction.id,
      timestamp: transaction.createdAt
    });
  } catch (error) {
    console.error('createEntry error:', error);
    return res.status(500).json({ success: false, message: 'Failed to save entry. Please try again.' });
  }
}

/**
 * Get Shop's Own Entries (Paginated & Filterable)
 */
export async function getEntries(req, res) {
  try {
    const shopId = req.user.shopId;
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '15', 10);
    const search = req.query.search ? req.query.search.trim() : '';
    const type = req.query.type || '';

    const skip = (page - 1) * limit;

    const where = {
      shopId,
      ...(type && { type }),
      ...(search && {
        OR: [
          { personName: { contains: search } },
          { personPhone: { contains: search } },
          { device: { imei1: { contains: search } } },
          { device: { brand: { contains: search } } },
          { device: { model: { contains: search } } }
        ]
      })
    };

    const [entries, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          device: true,
          enteredBy: { select: { id: true, fullName: true, username: true } }
        }
      }),
      prisma.transaction.count({ where })
    ]);

    // Format CNIC for display to shopkeeper (masked: e.g. 42101-*******-1)
    const formatted = entries.map((entry) => {
      const plainCnic = decryptText(entry.personCnicEncrypted);
      const cleanDigits = normalizeCnic(plainCnic);
      let maskedCnic = '*****';
      if (cleanDigits.length === 13) {
        maskedCnic = `${cleanDigits.slice(0, 5)}-*******-${cleanDigits.slice(12, 13)}`;
      }

      return {
        id: entry.id,
        type: entry.type,
        personName: entry.personName,
        personCnicMasked: maskedCnic,
        personPhone: entry.personPhone,
        price: entry.price,
        notes: entry.notes,
        createdAt: entry.createdAt,
        device: {
          brand: entry.device.brand,
          model: entry.device.model,
          imei1: entry.device.imei1,
          imei2: entry.device.imei2,
          color: entry.device.color
        },
        enteredBy: entry.enteredBy
      };
    });

    return res.json({
      success: true,
      entries: formatted,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('getEntries error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve entries.' });
  }
}

/**
 * Get Shop Dashboard Stats
 */
export async function getShopStats(req, res) {
  try {
    const shopId = req.user.shopId;
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [todayCount, monthCount, totalCount, recentEntries, shop] = await Promise.all([
      prisma.transaction.count({
        where: { shopId, createdAt: { gte: startOfToday } }
      }),
      prisma.transaction.count({
        where: { shopId, createdAt: { gte: startOfMonth } }
      }),
      prisma.transaction.count({
        where: { shopId }
      }),
      prisma.transaction.findMany({
        where: { shopId },
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          device: true,
          enteredBy: { select: { fullName: true } }
        }
      }),
      prisma.shop.findUnique({
        where: { id: shopId }
      })
    ]);

    return res.json({
      success: true,
      shop: {
        shopName: shop?.shopName,
        shopCode: shop?.shopCode,
        city: shop?.city,
        area: shop?.area,
        status: shop?.status
      },
      stats: {
        todayCount,
        monthCount,
        totalCount
      },
      recentEntries: recentEntries.map((e) => ({
        id: e.id,
        type: e.type,
        personName: e.personName,
        personPhone: e.personPhone,
        brand: e.device.brand,
        model: e.device.model,
        imei1: e.device.imei1,
        enteredBy: e.enteredBy?.fullName,
        createdAt: e.createdAt
      }))
    });
  } catch (error) {
    console.error('getShopStats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve shop statistics.' });
  }
}

/**
 * Get Shop Employees (Shop Owner only)
 */
export async function getEmployees(req, res) {
  try {
    const shopId = req.user.shopId;
    const employees = await prisma.user.findMany({
      where: {
        shopId,
        role: 'SHOP_EMPLOYEE'
      },
      select: {
        id: true,
        username: true,
        fullName: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json({ success: true, employees });
  } catch (error) {
    console.error('getEmployees error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load employee list.' });
  }
}

/**
 * Create Employee for Shop (Shop Owner only)
 */
export async function createEmployee(req, res) {
  try {
    const shopId = req.user.shopId;
    const { username, fullName, password } = req.body;

    if (!username || !fullName || !password) {
      return res.status(400).json({ success: false, message: 'Username, full name, and password are required.' });
    }

    const cleanUsername = username.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { username: cleanUsername } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Username already in use.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const employee = await prisma.user.create({
      data: {
        username: cleanUsername,
        fullName: fullName.trim(),
        passwordHash,
        role: 'SHOP_EMPLOYEE',
        shopId,
        isActive: true,
        mustChangePassword: true
      },
      select: {
        id: true,
        username: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    });

    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'EMPLOYEE_CREATED',
      entity: 'USER',
      entityId: employee.id,
      req,
      details: { shopId, employeeUsername: cleanUsername }
    });

    return res.json({ success: true, message: 'Employee account created.', employee });
  } catch (error) {
    console.error('createEmployee error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create employee.' });
  }
}

/**
 * Toggle Employee Active Status or Delete (Shop Owner only)
 */
export async function toggleEmployeeStatus(req, res) {
  try {
    const shopId = req.user.shopId;
    const { id } = req.params;
    const { isActive } = req.body;

    const employee = await prisma.user.findFirst({
      where: { id, shopId, role: 'SHOP_EMPLOYEE' }
    });

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive: Boolean(isActive) },
      select: { id: true, username: true, fullName: true, isActive: true }
    });

    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'EMPLOYEE_STATUS_CHANGED',
      entity: 'USER',
      entityId: employee.id,
      req,
      details: { shopId, isActive: Boolean(isActive) }
    });

    return res.json({ success: true, message: 'Employee status updated.', employee: updated });
  } catch (error) {
    console.error('toggleEmployeeStatus error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update employee status.' });
  }
}
