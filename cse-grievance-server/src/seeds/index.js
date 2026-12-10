import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { config } from "../config/index.js";
import { Role } from "../models/Role.js";
import { User } from "../models/User.js";
import { Case } from "../models/Case.js";
import { CaseStatusHistory } from "../models/CaseStatusHistory.js";
import { CaseMessage } from "../models/CaseMessage.js";
import { CaseEvidence } from "../models/CaseEvidence.js";
import { AuditLog } from "../models/AuditLog.js";
import { SystemConfig } from "../models/SystemConfig.js";
import { ROLES, PERMISSIONS } from "../config/constants.js";
import { DEFAULT_CONFIG } from "../services/configService.js";

const roleDefinitions = {
  [ROLES.STUDENT]: [
    PERMISSIONS.CASE_CREATE, PERMISSIONS.CASE_READ_OWN, PERMISSIONS.CASE_UPDATE_OWN,
    PERMISSIONS.CASE_DELETE_OWN, PERMISSIONS.EVIDENCE_UPLOAD, PERMISSIONS.EVIDENCE_READ,
    PERMISSIONS.CASE_RESPOND,
  ],
  [ROLES.TEACHER]: [
    PERMISSIONS.CASE_CREATE, PERMISSIONS.CASE_READ_OWN, PERMISSIONS.CASE_UPDATE_OWN,
    PERMISSIONS.CASE_DELETE_OWN, PERMISSIONS.EVIDENCE_UPLOAD, PERMISSIONS.EVIDENCE_READ,
    PERMISSIONS.CASE_RESPOND,
  ],
  [ROLES.FACULTY]: [
    PERMISSIONS.CASE_CREATE, PERMISSIONS.CASE_READ_OWN, PERMISSIONS.CASE_UPDATE_OWN,
    PERMISSIONS.CASE_DELETE_OWN, PERMISSIONS.EVIDENCE_UPLOAD, PERMISSIONS.EVIDENCE_READ,
    PERMISSIONS.CASE_RESPOND,
  ],
  [ROLES.STAFF]: [
    PERMISSIONS.CASE_CREATE, PERMISSIONS.CASE_READ_OWN, PERMISSIONS.CASE_UPDATE_OWN,
    PERMISSIONS.CASE_DELETE_OWN, PERMISSIONS.EVIDENCE_UPLOAD, PERMISSIONS.EVIDENCE_READ,
    PERMISSIONS.CASE_RESPOND,
  ],
  [ROLES.HOD]: [
    PERMISSIONS.CASE_READ_ALL, PERMISSIONS.CASE_UPDATE_ALL, PERMISSIONS.CASE_STATUS_UPDATE,
    PERMISSIONS.CASE_RESPOND, PERMISSIONS.CASE_REVEAL_IDENTITY, PERMISSIONS.EVIDENCE_READ,
    PERMISSIONS.USER_READ, PERMISSIONS.AUDIT_READ, PERMISSIONS.ANALYTICS_READ,
  ],
  [ROLES.ADMIN]: [
    PERMISSIONS.CASE_READ_ALL, PERMISSIONS.CASE_UPDATE_ALL, PERMISSIONS.CASE_DELETE_ALL,
    PERMISSIONS.CASE_STATUS_UPDATE, PERMISSIONS.CASE_REVEAL_IDENTITY, PERMISSIONS.EVIDENCE_READ,
    PERMISSIONS.USER_READ, PERMISSIONS.USER_UPDATE, PERMISSIONS.USER_DELETE,
    PERMISSIONS.USER_MANAGE_ROLES, PERMISSIONS.AUDIT_READ, PERMISSIONS.SYSTEM_CONFIG,
    PERMISSIONS.ANALYTICS_READ,
  ],
};

const demoUsers = [
  { email: "2203054@student.ruet.ac.bd", name: "Tanzirul Islam", id: "2203054", role: ROLES.STUDENT },
  { email: "2203060@student.ruet.ac.bd", name: "Md. Abdullah Ash Shafi", id: "2203060", role: ROLES.STUDENT },
  { email: "xyz@cse.ruet.ac.bd", name: "Dr. Mahmudul Hasan", id: "T001", role: ROLES.TEACHER },
  { email: "hod@cse.ruet.ac.bd", name: "Prof. Department Head", id: "HOD001", role: ROLES.HOD },
  { email: "admin@cse.ruet.ac.bd", name: "System Admin", id: "ADM001", role: ROLES.ADMIN },
];

const daysAgo = (days, extraHours = 0) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000 - extraHours * 60 * 60 * 1000);

async function seed() {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log("Connected to MongoDB for seeding...");

    await Promise.all([
      Role.deleteMany({}),
      User.deleteMany({}),
      Case.deleteMany({}),
      CaseStatusHistory.deleteMany({}),
      CaseMessage.deleteMany({}),
      CaseEvidence.deleteMany({}),
      AuditLog.deleteMany({}),
      SystemConfig.deleteMany({}),
    ]);
    console.log("Cleared existing roles, users, cases, logs, and system config.");

    const roleDocs = {};
    for (const [name, permissions] of Object.entries(roleDefinitions)) {
      const role = await Role.create({ name, permissions });
      roleDocs[name] = role;
    }

    const defaultPassword = await bcrypt.hash("password123", 12);
    const userDocs = {};

    for (const userData of demoUsers) {
      const user = await User.create({
        institutionalEmail: userData.email,
        passwordHash: defaultPassword,
        role: roleDocs[userData.role]._id,
        name: userData.name,
        studentOrEmployeeId: userData.id,
        department: "CSE",
        isVerified: true,
      });
      userDocs[userData.email] = user;
      console.log(`Created user: ${userData.name} (${userData.email}) [${userData.role}]`);
    }

    for (const [key, def] of Object.entries(DEFAULT_CONFIG)) {
      await SystemConfig.create({ key, value: def.value, description: def.description });
    }

    const s1 = userDocs["2203054@student.ruet.ac.bd"];
    const s2 = userDocs["2203060@student.ruet.ac.bd"];
    const t1 = userDocs["xyz@cse.ruet.ac.bd"];
    const hod = userDocs["hod@cse.ruet.ac.bd"];

    const sampleCases = [
      {
        caseId: "CSE-2026-00001",
        category: "facility",
        title: "Overhead Projector & HDMI Port Malfunction in Room CSE-302",
        description:
          "The ceiling-mounted projector in Room CSE-302 flickers continuously and the podium HDMI cable fails to detect laptops, causing 15-20 minute delays at the start of morning theory classes.",
        privacyMode: "identified",
        status: "resolved",
        priority: "high",
        submitterUserId: s1._id,
        courseOrContext: "CSE 3201 (Morning Lectures)",
        createdAt: daysAgo(12),
        history: [
          { from: "submitted", to: "acknowledged", at: daysAgo(11, 18), by: hod._id, reason: "Forwarded to department lab technician for inspection." },
          { from: "acknowledged", to: "action_taken", at: daysAgo(10), by: hod._id, reason: "Faulty HDMI wall plate and cable identified; replacement ordered." },
          { from: "action_taken", to: "resolved", at: daysAgo(8), by: hod._id, reason: "HDMI port and projector lamp replaced and tested." },
        ],
        messages: [
          { sender: hod, role: "hod", name: hod.name, body: "The lab technician inspected Room 302. A new HDMI coupler and cable have been installed today.", at: daysAgo(8) },
          { sender: s1, role: "student", name: s1.name, body: "Confirmed during today's 9:00 AM class — the projector works properly now. Thank you.", at: daysAgo(7, 20) },
        ],
      },
      {
        caseId: "CSE-2026-00002",
        category: "academic",
        title: "Request for Re-evaluation of CSE 3103 CT-2 Script Marks",
        description:
          "My answer for Question 2(b) on pipelined hazard detection appears to have been skipped during totaling in CT-2. I kindly request a script re-check before final internal marks are compiled.",
        privacyMode: "protected",
        status: "under_review",
        priority: "medium",
        submitterUserId: s1._id,
        courseOrContext: "CSE 3103 — Microprocessors & Assembly",
        createdAt: daysAgo(6),
        history: [
          { from: "submitted", to: "acknowledged", at: daysAgo(5, 16), by: hod._id, reason: "Received; coordinating with course teacher." },
          { from: "acknowledged", to: "under_review", at: daysAgo(4), by: hod._id, reason: "Course teacher reviewing CT-2 script." },
        ],
        messages: [
          { sender: hod, role: "hod", name: hod.name, body: "Your script review request has been shared with the course instructor. You will be notified once verified.", at: daysAgo(4) },
        ],
      },
      {
        caseId: "CSE-2026-00003",
        category: "facility",
        title: "Linux Lab Workstations Failing to Boot & Frequent LAN Drops in Lab-2",
        description:
          "Six workstations in the back row of Software Engineering Lab-2 freeze at GRUB during OS practicals, and the Ethernet switch drops connections every few minutes during lab tests.",
        privacyMode: "identified",
        status: "action_taken",
        priority: "urgent",
        submitterUserId: s2._id,
        courseOrContext: "CSE 3200 / OS Sessional",
        createdAt: daysAgo(5),
        history: [
          { from: "submitted", to: "acknowledged", at: daysAgo(4, 20), by: hod._id, reason: "Marked urgent ahead of upcoming lab evaluations." },
          { from: "acknowledged", to: "action_taken", at: daysAgo(3), by: hod._id, reason: "IT support re-imaging affected PCs and replacing faulty patch cables." },
        ],
        messages: [],
      },
      {
        caseId: "CSE-2026-00004",
        category: "administration",
        title: "Delay in Issuing Industrial Attachment Verification Letters",
        description:
          "Several 3rd-year students submitted applications for industrial attachment recommendation letters over a week ago, but the office has not yet provided signed copies needed for company deadlines.",
        privacyMode: "identified",
        status: "acknowledged",
        priority: "medium",
        submitterUserId: s2._id,
        courseOrContext: "Departmental Office / Industrial Training",
        createdAt: daysAgo(4),
        history: [
          { from: "submitted", to: "acknowledged", at: daysAgo(3, 12), by: hod._id, reason: "Office assistant instructed to prioritize pending letters." },
        ],
        messages: [],
      },
      {
        caseId: "CSE-2026-00005",
        category: "faculty_conduct",
        title: "Unannounced Lab Quiz Rescheduling Outside Official Timetable",
        description:
          "A sessional quiz was shifted to an evening slot with less than 3 hours' notice, clashing with another departmental lab and leaving students residing off-campus unable to attend.",
        privacyMode: "confidential",
        status: "investigation",
        priority: "high",
        escalated: true,
        escalatedAt: daysAgo(2),
        escalatedByUserId: hod._id,
        escalationReason: "Case exceeded 7-day SLA without resolution; escalated to departmental academic committee.",
        submitterUserId: s1._id,
        courseOrContext: "CSE 3202 Sessional",
        createdAt: daysAgo(10),
        history: [
          { from: "submitted", to: "acknowledged", at: daysAgo(9), by: hod._id, reason: "Acknowledged under confidential mode." },
          { from: "acknowledged", to: "under_review", at: daysAgo(6), by: hod._id, reason: "Checking official lab schedule records." },
          { from: "under_review", to: "investigation", at: daysAgo(2), by: hod._id, reason: "Escalated to academic committee for fair makeup arrangement." },
        ],
        messages: [
          { sender: hod, role: "hod", name: hod.name, body: "We are reviewing the scheduling conflict with the academic committee so affected students get a fair makeup slot.", at: daysAgo(2) },
        ],
      },
      {
        caseId: "CSE-2026-00006",
        category: "harassment",
        title: "Verbal Intimidation Near Evening Project Lab Corridor",
        description:
          "During late-evening project work in the 3rd-floor corridor, a group of senior students repeatedly pressured junior teammates with intimidating remarks. Requesting confidential intervention and evening corridor monitoring.",
        privacyMode: "confidential",
        status: "under_review",
        priority: "urgent",
        submitterUserId: s2._id,
        courseOrContext: "CSE Building 3rd Floor",
        createdAt: daysAgo(2),
        history: [
          { from: "submitted", to: "acknowledged", at: daysAgo(1, 22), by: hod._id, reason: "Prioritized immediately under strict confidentiality." },
          { from: "acknowledged", to: "under_review", at: daysAgo(1, 10), by: hod._id, reason: "Departmental disciplinary advisor notified." },
        ],
        messages: [],
      },
      {
        caseId: "CSE-2026-00007",
        category: "academic",
        title: "Course Registration Portal Prerequisite Mismatch for CSE 3200",
        description:
          "The registration portal blocked several regular-batch students from enrolling in CSE 3200 due to an outdated prerequisite flag from the previous syllabus.",
        privacyMode: "identified",
        status: "closed",
        priority: "low",
        submitterUserId: s1._id,
        courseOrContext: "Course Registration / Academic Portal",
        createdAt: daysAgo(18),
        history: [
          { from: "submitted", to: "acknowledged", at: daysAgo(17), by: hod._id, reason: "Reported to academic coordinator." },
          { from: "acknowledged", to: "resolved", at: daysAgo(15), by: hod._id, reason: "Prerequisite rule updated on portal." },
          { from: "resolved", to: "closed", at: daysAgo(14), by: hod._id, reason: "All affected students registered successfully." },
        ],
        messages: [],
      },
      {
        caseId: "CSE-2026-00008",
        category: "other",
        title: "Drinking Water Filter Needs Servicing on CSE 2nd Floor",
        description:
          "The water purifier near the 2nd-floor staircase has very low flow and a warning light blinking, indicating the filter cartridge is overdue for replacement.",
        privacyMode: "protected",
        status: "submitted",
        priority: "low",
        submitterUserId: s1._id,
        courseOrContext: "CSE Building 2nd Floor",
        createdAt: daysAgo(1),
        history: [],
        messages: [],
      },
      {
        caseId: "CSE-2026-00009",
        category: "facility",
        title: "Air Conditioning Unit Leaking Water in Departmental Seminar Library",
        description:
          "The split AC unit above the back reading table in the CSE seminar library is dripping water onto power sockets and bookshelves. Needs immediate servicing to prevent electrical hazard.",
        privacyMode: "identified",
        status: "submitted",
        priority: "high",
        submitterUserId: t1._id,
        courseOrContext: "CSE Seminar Library",
        createdAt: daysAgo(0, 4),
        history: [],
        messages: [],
      },
    ];

    for (const c of sampleCases) {
      const createdCase = await Case.create({
        caseId: c.caseId,
        category: c.category,
        title: c.title,
        description: c.description,
        privacyMode: c.privacyMode,
        status: c.status,
        priority: c.priority,
        escalated: Boolean(c.escalated),
        escalatedAt: c.escalatedAt,
        escalatedByUserId: c.escalatedByUserId || null,
        escalationReason: c.escalationReason,
        submitterUserId: c.submitterUserId,
        courseOrContext: c.courseOrContext,
        createdAt: c.createdAt,
        updatedAt: c.createdAt,
      });

      for (const h of c.history) {
        await CaseStatusHistory.create({
          caseId: createdCase._id,
          fromStatus: h.from,
          toStatus: h.to,
          changedBy: h.by,
          reason: h.reason,
          changedAt: h.at,
        });
      }

      for (const m of c.messages) {
        await CaseMessage.create({
          caseId: createdCase._id,
          senderUserId: m.sender._id,
          senderDisplayName: m.name,
          senderRole: m.role,
          body: m.body,
          createdAt: m.at,
        });
      }
    }

    console.log(`Seeded ${sampleCases.length} realistic cases across all 6 categories.`);
    console.log("\n--- Seed Complete ---");
    console.log("Demo login credentials (all passwords: password123):");
    demoUsers.forEach((u) => {
      console.log(`  ${u.role.padEnd(10)} -> ${u.email}`);
    });

    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
}

seed();
