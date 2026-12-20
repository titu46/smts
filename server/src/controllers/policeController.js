import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { prisma } from '../lib/prisma.js';
import { isValidImei } from '../utils/luhn.js';
import { encryptText, decryptText, hashCnic, normalizeCnic, formatCnic } from '../utils/crypto.js';
import { logAudit } from '../utils/audit.js';

// Pakistani CNIC Regex: 5 digits - 7 digits - 1 digit
const CNIC_REGEX = /^\d{5}-\d{7}-\d{1}$/;
const PHONE_REGEX = /^03\d{2}-?\d{7}$/;

/**
 * Helper to generate random strong password
 */
function generateStrongTempPassword() {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const special = '@#$%=!';
  
  let pwd = '';
  pwd += upper[Math.floor(Math.random() * upper.length)];
  pwd += lower[Math.floor(Math.random() * lower.length)];
  pwd += digits[Math.floor(Math.random() * digits.length)];
  pwd += special[Math.floor(Math.random() * special.length)];

  const all = upper + lower + digits + special;
  for (let i = 0; i < 6; i++) {
    pwd += all[Math.floor(Math.random() * all.length)];
  }
  return pwd;
}

/**
 * Police Dashboard Statistics
 */
export async function getPoliceStats(req, res) {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalShops,
      totalEntries,
      activeStolenReports,
      newAlertsCount,
      recoveredAlertsCount,
      recentAlerts,
      allTransactionsPast30Days,
      alertsByCity
    ] = await Promise.all([
      prisma.shop.count(),
      prisma.transaction.count(),
      prisma.stolenReport.count({ where: { status: 'ACTIVE' } }),
      prisma.alert.count({ where: { status: 'NEW' } }),
      prisma.alert.count({ where: { status: 'RECOVERED' } }),
      prisma.alert.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          stolenReport: true,
          shop: true,
          transaction: {
            include: { device: true }
          }
        }
      }),
      // Last 30 days daily transactions
      prisma.transaction.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true }
      }),
      // Alerts grouped by shop city
      prisma.alert.findMany({
        select: {
          shop: { select: { city: true } }
        }
      })
    ]);

    // Aggregate 30-day timeline
    const timelineMap = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      timelineMap[key] = 0;
    }

    allTransactionsPast30Days.forEach((t) => {
      const key = t.createdAt.toISOString().slice(0, 10);
      if (timelineMap[key] !== undefined) {
        timelineMap[key]++;
      }
    });

    const entriesChart = Object.keys(timelineMap).map((date) => ({
      date: date.slice(5), // MM-DD
      entries: timelineMap[date]
    }));

    // Aggregate alerts by city
    const cityMap = {};
    alertsByCity.forEach((a) => {
      const city = a.shop?.city || 'Unknown';
      cityMap[city] = (cityMap[city] || 0) + 1;
    });

    const alertsByCityChart = Object.keys(cityMap).map((city) => ({
      city,
      count: cityMap[city]
    }));

    return res.json({
      success: true,
      stats: {
        totalShops,
        totalEntries,
        activeStolenReports,
        newAlertsCount,
        recoveredAlertsCount
      },
      charts: {
        entriesChart,
        alertsByCityChart
      },
      recentAlerts: recentAlerts.map((a) => ({
        id: a.id,
        severity: a.severity,
        status: a.status,
        createdAt: a.createdAt,
        firNumber: a.stolenReport?.firNumber || 'N/A',
        shopName: a.shop?.shopName,
        city: a.shop?.city,
        device: a.transaction?.device ? `${a.transaction.device.brand} ${a.transaction.device.model}` : 'Unknown'
      }))
    });
  } catch (error) {
    console.error('getPoliceStats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve dashboard stats.' });
  }
}

/**
 * Get Police Alerts with filter and pagination
 */
export async function getAlerts(req, res) {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '15', 10);
    const status = req.query.status || '';
    const severity = req.query.severity || '';
    const search = req.query.search ? req.query.search.trim() : '';

    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
      ...(severity && { severity }),
      ...(search && {
        OR: [
          { stolenReport: { firNumber: { contains: search } } },
          { shop: { shopName: { contains: search } } },
          { shop: { city: { contains: search } } },
          { transaction: { device: { imei1: { contains: search } } } },
          { transaction: { device: { brand: { contains: search } } } },
          { transaction: { personName: { contains: search } } },
          { transaction: { personPhone: { contains: search } } }
        ]
      })
    };

    const [alerts, total] = await Promise.all([
      prisma.alert.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          stolenReport: true,
          shop: true,
          assignedTo: { select: { id: true, fullName: true, username: true } },
          transaction: {
            include: {
              device: true,
              enteredBy: { select: { id: true, fullName: true, username: true } }
            }
          }
        }
      }),
      prisma.alert.count({ where })
    ]);

    const formatted = alerts.map((a) => ({
      id: a.id,
      severity: a.severity,
      status: a.status,
      policeNotes: a.policeNotes,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
      assignedTo: a.assignedTo,
      stolenReport: a.stolenReport
        ? {
            id: a.stolenReport.id,
            firNumber: a.stolenReport.firNumber,
            policeStation: a.stolenReport.policeStation,
            city: a.stolenReport.city,
            ownerName: a.stolenReport.ownerName,
            ownerPhone: a.stolenReport.ownerPhone,
            dateStolen: a.stolenReport.dateStolen,
            status: a.stolenReport.status
          }
        : null,
      shop: {
        id: a.shop.id,
        shopCode: a.shop.shopCode,
        shopName: a.shop.shopName,
        ownerName: a.shop.ownerName,
        phone: a.shop.phone,
        city: a.shop.city,
        area: a.shop.area,
        address: a.shop.address,
        licenseNo: a.shop.licenseNo
      },
      device: a.transaction?.device
        ? {
            id: a.transaction.device.id,
            brand: a.transaction.device.brand,
            model: a.transaction.device.model,
            imei1: a.transaction.device.imei1,
            imei2: a.transaction.device.imei2,
            color: a.transaction.device.color
          }
        : null,
      person: a.transaction
        ? {
            name: a.transaction.personName,
            phone: a.transaction.personPhone,
            type: a.transaction.type,
            price: a.transaction.price,
            notes: a.transaction.notes,
            transactionId: a.transaction.id
          }
        : null
    }));

    return res.json({
      success: true,
      alerts: formatted,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('getAlerts error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve alerts.' });
  }
}

/**
 * Update Alert (Status, Notes, Officer Assignment)
 */
export async function updateAlert(req, res) {
  try {
    const { id } = req.params;
    const { status, assignedToUserId, policeNotes } = req.body;

    const alert = await prisma.alert.findUnique({
      where: { id },
      include: { stolenReport: true }
    });

    if (!alert) {
      return res.status(404).json({ success: false, message: 'Alert not found.' });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (assignedToUserId !== undefined) updateData.assignedToUserId = assignedToUserId || null;
    if (policeNotes !== undefined) updateData.policeNotes = policeNotes;

    const updatedAlert = await prisma.alert.update({
      where: { id },
      data: updateData,
      include: {
        stolenReport: true,
        shop: true,
        assignedTo: { select: { id: true, fullName: true, username: true } },
        transaction: {
          include: { device: true }
        }
      }
    });

    // If marked as RECOVERED, synchronize with StolenReport
    if (status === 'RECOVERED' && alert.stolenReportId) {
      await prisma.stolenReport.update({
        where: { id: alert.stolenReportId },
        data: {
          status: 'RECOVERED',
          recoveredAt: new Date()
        }
      });

      await logAudit({
        userId: req.user.id,
        role: req.user.role,
        action: 'STOLEN_DEVICE_RECOVERED',
        entity: 'STOLEN_REPORT',
        entityId: alert.stolenReportId,
        req,
        details: { alertId: id, firNumber: alert.stolenReport?.firNumber }
      });
    }

    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'ALERT_UPDATED',
      entity: 'ALERT',
      entityId: id,
      req,
      details: { newStatus: status, assignedToUserId, policeNotes }
    });

    // Notify connected police sockets
    const io = req.app.get('io');
    if (io) {
      io.to('police-room').emit('alert-updated', {
        id: updatedAlert.id,
        status: updatedAlert.status,
        policeNotes: updatedAlert.policeNotes,
        assignedTo: updatedAlert.assignedTo,
        updatedAt: updatedAlert.updatedAt
      });
    }

    return res.json({
      success: true,
      message: 'Alert updated successfully.',
      alert: updatedAlert
    });
  } catch (error) {
    console.error('updateAlert error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update alert.' });
  }
}

/**
 * Decrypt Sensitive CNIC for Authorized Police Officer (with Mandatory Audit Trail)
 */
export async function decryptCnic(req, res) {
  try {
    const { entity, entityId } = req.body;

    if (!entity || !entityId) {
      return res.status(400).json({ success: false, message: 'Entity type and ID required.' });
    }

    let encryptedPayload = null;
    let label = '';

    if (entity === 'TRANSACTION') {
      const transaction = await prisma.transaction.findUnique({
        where: { id: entityId },
        include: { device: true, shop: true }
      });
      if (!transaction) return res.status(404).json({ success: false, message: 'Transaction not found.' });
      encryptedPayload = transaction.personCnicEncrypted;
      label = `Transaction by ${transaction.personName} at ${transaction.shop?.shopName}`;
    } else if (entity === 'SHOP') {
      const shop = await prisma.shop.findUnique({ where: { id: entityId } });
      if (!shop) return res.status(404).json({ success: false, message: 'Shop not found.' });
      encryptedPayload = shop.ownerCnicEncrypted;
      label = `Owner of ${shop.shopName}`;
    } else if (entity === 'STOLEN_REPORT') {
      const report = await prisma.stolenReport.findUnique({ where: { id: entityId } });
      if (!report) return res.status(404).json({ success: false, message: 'Stolen report not found.' });
      encryptedPayload = report.ownerCnicEncrypted;
      label = `Victim ${report.ownerName} (FIR #${report.firNumber})`;
    } else {
      return res.status(400).json({ success: false, message: 'Unsupported entity for CNIC decryption.' });
    }

    const decrypted = decryptText(encryptedPayload);
    const cleanDigits = normalizeCnic(decrypted);
    const formattedCnic = formatCnic(cleanDigits);

    // Mandatory Security Audit Log
    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'VIEW_DECRYPTED_CNIC',
      entity,
      entityId,
      req,
      details: {
        officer: req.user.fullName,
        officerUsername: req.user.username,
        entityDescription: label
      }
    });

    return res.json({
      success: true,
      cnic: formattedCnic
    });
  } catch (error) {
    console.error('decryptCnic error:', error);
    return res.status(500).json({ success: false, message: 'Failed to decrypt CNIC.' });
  }
}

/**
 * List Stolen Reports
 */
export async function getStolenReports(req, res) {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '15', 10);
    const status = req.query.status || '';
    const search = req.query.search ? req.query.search.trim() : '';

    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
      ...(search && {
        OR: [
          { firNumber: { contains: search } },
          { imei1: { contains: search } },
          { imei2: { contains: search } },
          { ownerName: { contains: search } },
          { ownerPhone: { contains: search } },
          { brand: { contains: search } },
          { model: { contains: search } },
          { city: { contains: search } },
          { policeStation: { contains: search } }
        ]
      })
    };

    const [reports, total] = await Promise.all([
      prisma.stolenReport.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          reportedBy: { select: { fullName: true, username: true } },
          alerts: {
            include: {
              shop: { select: { shopName: true, city: true } }
            }
          }
        }
      }),
      prisma.stolenReport.count({ where })
    ]);

    return res.json({
      success: true,
      reports,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('getStolenReports error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve stolen reports.' });
  }
}

/**
 * Add Stolen Report
 */
export async function createStolenReport(req, res) {
  try {
    const {
      imei1,
      imei2,
      brand,
      model,
      ownerName,
      ownerPhone,
      ownerCnic,
      firNumber,
      policeStation,
      city,
      dateStolen
    } = req.body;

    if (!imei1 || !brand || !model || !ownerName || !ownerPhone || !firNumber || !policeStation || !city || !dateStolen) {
      return res.status(400).json({ success: false, message: 'All required FIR details must be supplied.' });
    }

    const cleanImei1 = imei1.trim();
    if (!isValidImei(cleanImei1)) {
      return res.status(400).json({ success: false, message: 'Invalid primary IMEI number (fails Luhn checksum).' });
    }

    let cleanImei2 = null;
    if (imei2 && imei2.trim()) {
      cleanImei2 = imei2.trim();
      if (!isValidImei(cleanImei2)) {
        return res.status(400).json({ success: false, message: 'Invalid secondary IMEI number (fails Luhn checksum).' });
      }
    }

    const cleanFir = firNumber.trim().toUpperCase();

    // Check duplicate FIR
    const existingFir = await prisma.stolenReport.findUnique({
      where: { firNumber: cleanFir }
    });
    if (existingFir) {
      return res.status(400).json({ success: false, message: 'A report with this FIR number already exists.' });
    }

    // Check duplicate active report for same IMEI
    const existingActive = await prisma.stolenReport.findFirst({
      where: {
        status: 'ACTIVE',
        OR: [{ imei1: cleanImei1 }, { imei2: cleanImei1 }]
      }
    });
    if (existingActive) {
      return res.status(400).json({
        success: false,
        message: `An active stolen report already exists for this IMEI under FIR #${existingActive.firNumber}.`
      });
    }

    let ownerCnicEncrypted = null;
    if (ownerCnic && ownerCnic.trim()) {
      const cleanOwnerCnic = normalizeCnic(ownerCnic);
      ownerCnicEncrypted = encryptText(cleanOwnerCnic);
    }

    const report = await prisma.stolenReport.create({
      data: {
        imei1: cleanImei1,
        imei2: cleanImei2,
        brand: brand.trim(),
        model: model.trim(),
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        ownerCnicEncrypted,
        firNumber: cleanFir,
        policeStation: policeStation.trim(),
        city: city.trim(),
        dateStolen: new Date(dateStolen),
        status: 'ACTIVE',
        reportedByUserId: req.user.id
      }
    });

    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'STOLEN_REPORT_CREATED',
      entity: 'STOLEN_REPORT',
      entityId: report.id,
      req,
      details: { firNumber: cleanFir, imei1: cleanImei1, city }
    });

    // Check if any shop has ALREADY received this phone recently!
    const existingTransactions = await prisma.transaction.findMany({
      where: {
        device: {
          OR: [
            { imei1: cleanImei1 },
            { imei2: cleanImei1 },
            ...(cleanImei2 ? [{ imei1: cleanImei2 }, { imei2: cleanImei2 }] : [])
          ]
        }
      },
      include: {
        shop: true,
        device: true,
        enteredBy: { select: { fullName: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 1
    });

    if (existingTransactions.length > 0) {
      const match = existingTransactions[0];
      const newAlert = await prisma.alert.create({
        data: {
          stolenReportId: report.id,
          transactionId: match.id,
          shopId: match.shopId,
          severity: 'HIGH',
          status: 'NEW',
          policeNotes: `HISTORICAL MATCH: Stolen phone registered previously at ${match.shop.shopName} (${match.shop.city}) on ${match.createdAt.toISOString().slice(0, 10)}.`
        },
        include: {
          stolenReport: true,
          shop: true,
          transaction: { include: { device: true } }
        }
      });

      const io = req.app.get('io');
      if (io) {
        io.to('police-room').emit('new-alert', {
          id: newAlert.id,
          severity: 'HIGH',
          status: 'NEW',
          createdAt: newAlert.createdAt,
          policeNotes: newAlert.policeNotes,
          firNumber: report.firNumber,
          stolenReport: report,
          device: match.device,
          shop: match.shop,
          person: {
            name: match.personName,
            phone: match.personPhone
          }
        });
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Stolen mobile report filed successfully.',
      report
    });
  } catch (error) {
    console.error('createStolenReport error:', error);
    return res.status(500).json({ success: false, message: 'Failed to record stolen report.' });
  }
}

/**
 * Update Stolen Report Status
 */
export async function updateStolenReportStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['ACTIVE', 'RECOVERED', 'CLOSED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const updated = await prisma.stolenReport.update({
      where: { id },
      data: {
        status,
        ...(status === 'RECOVERED' ? { recoveredAt: new Date() } : {})
      }
    });

    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'STOLEN_REPORT_STATUS_CHANGED',
      entity: 'STOLEN_REPORT',
      entityId: id,
      req,
      details: { newStatus: status, firNumber: updated.firNumber }
    });

    return res.json({ success: true, message: 'Report status updated.', report: updated });
  } catch (error) {
    console.error('updateStolenReportStatus error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update report status.' });
  }
}

/**
 * List All Registered Shops
 */
export async function getShops(req, res) {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);
    const status = req.query.status || '';
    const city = req.query.city || '';
    const search = req.query.search ? req.query.search.trim() : '';

    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
      ...(city && { city }),
      ...(search && {
        OR: [
          { shopName: { contains: search } },
          { shopCode: { contains: search } },
          { ownerName: { contains: search } },
          { phone: { contains: search } },
          { area: { contains: search } },
          { licenseNo: { contains: search } }
        ]
      })
    };

    const [shops, total] = await Promise.all([
      prisma.shop.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          users: {
            select: { id: true, username: true, fullName: true, role: true, isActive: true, lastLoginAt: true }
          },
          _count: {
            select: { transactions: true, alerts: true }
          }
        }
      }),
      prisma.shop.count({ where })
    ]);

    return res.json({
      success: true,
      shops,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('getShops error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve shops.' });
  }
}

/**
 * Register New Shop (Police Admin)
 * Auto-generates unique credentials and displays them once
 */
export async function createShop(req, res) {
  try {
    const {
      shopName,
      ownerName,
      ownerCnic,
      phone,
      city,
      area,
      address,
      licenseNo,
      customUsername,
      customPassword
    } = req.body;

    if (!shopName || !ownerName || !ownerCnic || !phone || !city || !area || !address || !licenseNo) {
      return res.status(400).json({ success: false, message: 'All shop and owner details are required.' });
    }

    const cleanCnic = normalizeCnic(ownerCnic);
    if (cleanCnic.length !== 13) {
      return res.status(400).json({ success: false, message: 'Owner CNIC must be 13 digits.' });
    }

    // Auto-generate Shop Code
    const count = await prisma.shop.count();
    const shopCode = `SHP-${String(count + 1).padStart(4, '0')}`;

    // Auto-generate username or use custom
    const username = customUsername ? customUsername.trim().toLowerCase() : `shop${String(count + 1).padStart(3, '0')}`;
    const rawPassword = customPassword ? customPassword.trim() : generateStrongTempPassword();

    // Check if username taken
    const existingUser = await prisma.user.findUnique({ where: { username } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: `Username "${username}" is already in use. Please specify another.` });
    }

    const ownerCnicEncrypted = encryptText(cleanCnic);
    const passwordHash = await bcrypt.hash(rawPassword, 12);

    const shop = await prisma.shop.create({
      data: {
        shopCode,
        shopName: shopName.trim(),
        ownerName: ownerName.trim(),
        ownerCnicEncrypted,
        phone: phone.trim(),
        city: city.trim(),
        area: area.trim(),
        address: address.trim(),
        licenseNo: licenseNo.trim(),
        status: 'ACTIVE',
        users: {
          create: {
            username,
            fullName: ownerName.trim(),
            passwordHash,
            role: 'SHOP_OWNER',
            isActive: true,
            mustChangePassword: true
          }
        }
      },
      include: {
        users: true
      }
    });

    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'SHOP_CREATED',
      entity: 'SHOP',
      entityId: shop.id,
      req,
      details: {
        shopCode,
        shopName: shop.shopName,
        city: shop.city,
        assignedUsername: username
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Shop registered successfully.',
      shop: {
        id: shop.id,
        shopCode: shop.shopCode,
        shopName: shop.shopName,
        ownerName: shop.ownerName,
        city: shop.city,
        area: shop.area,
        address: shop.address,
        phone: shop.phone,
        licenseNo: shop.licenseNo
      },
      credentials: {
        username,
        temporaryPassword: rawPassword,
        portalUrl: '/shop/login'
      }
    });
  } catch (error) {
    console.error('createShop error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create shop account.' });
  }
}

/**
 * Update Shop Status (ACTIVE, SUSPENDED, BLOCKED)
 */
export async function updateShopStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['ACTIVE', 'SUSPENDED', 'BLOCKED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid shop status.' });
    }

    const shop = await prisma.shop.update({
      where: { id },
      data: { status }
    });

    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'SHOP_STATUS_CHANGED',
      entity: 'SHOP',
      entityId: id,
      req,
      details: { shopCode: shop.shopCode, status }
    });

    return res.json({ success: true, message: `Shop status changed to ${status}.`, shop });
  } catch (error) {
    console.error('updateShopStatus error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update shop status.' });
  }
}

/**
 * Reset Shop Owner Password (Police Admin)
 */
export async function resetShopPassword(req, res) {
  try {
    const { id } = req.params; // shopId
    const { customPassword } = req.body;

    const owner = await prisma.user.findFirst({
      where: { shopId: id, role: 'SHOP_OWNER' }
    });

    if (!owner) {
      return res.status(404).json({ success: false, message: 'Shop owner account not found.' });
    }

    const newTempPassword = customPassword && customPassword.trim() ? customPassword.trim() : generateStrongTempPassword();
    const passwordHash = await bcrypt.hash(newTempPassword, 12);

    await prisma.user.update({
      where: { id: owner.id },
      data: {
        passwordHash,
        mustChangePassword: true,
        failedLoginAttempts: 0,
        lockedUntil: null
      }
    });

    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'SHOP_PASSWORD_RESET',
      entity: 'USER',
      entityId: owner.id,
      req,
      details: { shopId: id, ownerUsername: owner.username }
    });

    return res.json({
      success: true,
      message: 'Password reset successfully.',
      credentials: {
        username: owner.username,
        temporaryPassword: newTempPassword
      }
    });
  } catch (error) {
    console.error('resetShopPassword error:', error);
    return res.status(500).json({ success: false, message: 'Failed to reset shop password.' });
  }
}

/**
 * Unified Police Search Center
 * Searches IMEI, CNIC, Phone Number, or FIR Number
 */
export async function unifiedSearch(req, res) {
  try {
    const query = req.query.q ? req.query.q.trim() : '';
    if (!query || query.length < 3) {
      return res.status(400).json({ success: false, message: 'Search query must be at least 3 characters.' });
    }

    const cleanDigits = normalizeCnic(query);
    const cnicHash = cleanDigits.length >= 10 ? hashCnic(cleanDigits) : null;

    // 1. Search Devices & Device History
    const devices = await prisma.device.findMany({
      where: {
        OR: [
          { imei1: { contains: query } },
          { imei2: { contains: query } }
        ]
      },
      include: {
        transactions: {
          orderBy: { createdAt: 'desc' },
          include: {
            shop: true,
            enteredBy: { select: { fullName: true } }
          }
        }
      }
    });

    // 2. Search Stolen Reports
    const stolenReports = await prisma.stolenReport.findMany({
      where: {
        OR: [
          { firNumber: { contains: query } },
          { imei1: { contains: query } },
          { imei2: { contains: query } },
          { ownerPhone: { contains: query } },
          { ownerName: { contains: query } }
        ]
      },
      include: {
        reportedBy: { select: { fullName: true } },
        alerts: {
          include: { shop: true }
        }
      }
    });

    // 3. Search Transactions by Person Name, Phone, or CNIC hash
    const transactions = await prisma.transaction.findMany({
      where: {
        OR: [
          { personName: { contains: query } },
          { personPhone: { contains: query } },
          ...(cnicHash ? [{ personCnicHash: cnicHash }] : [])
        ]
      },
      orderBy: { createdAt: 'desc' },
      include: {
        shop: true,
        device: true,
        enteredBy: { select: { fullName: true } },
        alerts: true
      }
    });

    // 4. Search Shops
    const shops = await prisma.shop.findMany({
      where: {
        OR: [
          { shopName: { contains: query } },
          { shopCode: { contains: query } },
          { phone: { contains: query } },
          { city: { contains: query } }
        ]
      },
      include: {
        _count: { select: { transactions: true, alerts: true } }
      }
    });

    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'SEARCH_PERFORMED',
      entity: 'SEARCH',
      req,
      details: { query }
    });

    return res.json({
      success: true,
      query,
      results: {
        devices,
        stolenReports,
        transactions,
        shops
      }
    });
  } catch (error) {
    console.error('unifiedSearch error:', error);
    return res.status(500).json({ success: false, message: 'Search execution failed.' });
  }
}

/**
 * Get Audit Logs with filter and pagination
 */
export async function getAuditLogs(req, res) {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);
    const action = req.query.action || '';
    const userId = req.query.userId || '';
    const search = req.query.search ? req.query.search.trim() : '';

    const skip = (page - 1) * limit;

    const where = {
      ...(action && { action }),
      ...(userId && { userId }),
      ...(search && {
        OR: [
          { action: { contains: search } },
          { entity: { contains: search } },
          { entityId: { contains: search } },
          { ipAddress: { contains: search } },
          { details: { contains: search } }
        ]
      })
    };

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, username: true, fullName: true, role: true } }
        }
      }),
      prisma.auditLog.count({ where })
    ]);

    return res.json({
      success: true,
      logs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('getAuditLogs error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve audit logs.' });
  }
}

/**
 * Export Alerts as CSV
 */
export async function exportAlertsCsv(req, res) {
  try {
    const alerts = await prisma.alert.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        stolenReport: true,
        shop: true,
        assignedTo: { select: { fullName: true } },
        transaction: { include: { device: true } }
      }
    });

    const header = ['Alert ID', 'Severity', 'Status', 'FIR Number', 'Device Brand', 'Model', 'IMEI', 'Shop Code', 'Shop Name', 'City', 'Person Name', 'Person Phone', 'Officer Assigned', 'Created At'];
    
    const rows = alerts.map((a) => [
      a.id,
      a.severity,
      a.status,
      a.stolenReport?.firNumber || 'N/A',
      a.transaction?.device?.brand || 'N/A',
      a.transaction?.device?.model || 'N/A',
      a.transaction?.device?.imei1 || 'N/A',
      a.shop?.shopCode || 'N/A',
      `"${(a.shop?.shopName || '').replace(/"/g, '""')}"`,
      a.shop?.city || 'N/A',
      `"${(a.transaction?.personName || '').replace(/"/g, '""')}"`,
      a.transaction?.personPhone || 'N/A',
      a.assignedTo?.fullName || 'Unassigned',
      a.createdAt.toISOString()
    ]);

    const csvContent = [header.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'EXPORT_ALERTS_CSV',
      entity: 'ALERT',
      req
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=smts_police_alerts.csv');
    return res.send(csvContent);
  } catch (error) {
    console.error('exportAlertsCsv error:', error);
    return res.status(500).json({ success: false, message: 'Failed to export alerts.' });
  }
}

/**
 * Export Stolen Reports as CSV
 */
export async function exportReportsCsv(req, res) {
  try {
    const reports = await prisma.stolenReport.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        reportedBy: { select: { fullName: true } }
      }
    });

    const header = ['Report ID', 'FIR Number', 'Status', 'IMEI 1', 'IMEI 2', 'Brand', 'Model', 'Owner Name', 'Owner Phone', 'Police Station', 'City', 'Date Stolen', 'Reported By', 'Created At', 'Recovered At'];

    const rows = reports.map((r) => [
      r.id,
      r.firNumber,
      r.status,
      r.imei1,
      r.imei2 || 'N/A',
      r.brand,
      r.model,
      `"${r.ownerName.replace(/"/g, '""')}"`,
      r.ownerPhone,
      `"${r.policeStation.replace(/"/g, '""')}"`,
      r.city,
      r.dateStolen.toISOString().slice(0, 10),
      r.reportedBy?.fullName || 'N/A',
      r.createdAt.toISOString(),
      r.recoveredAt ? r.recoveredAt.toISOString() : 'N/A'
    ]);

    const csvContent = [header.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

    await logAudit({
      userId: req.user.id,
      role: req.user.role,
      action: 'EXPORT_REPORTS_CSV',
      entity: 'STOLEN_REPORT',
      req
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=smts_stolen_reports.csv');
    return res.send(csvContent);
  } catch (error) {
    console.error('exportReportsCsv error:', error);
    return res.status(500).json({ success: false, message: 'Failed to export stolen reports.' });
  }
}
