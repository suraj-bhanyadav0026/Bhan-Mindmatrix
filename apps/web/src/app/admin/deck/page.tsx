'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  AlertTriangle,
  RefreshCw,
  Database,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Server
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useDashboardTab } from '@/contexts/DashboardTabContext';
import {
  AdminOverviewSection,
  AdminOverviewData,
  TelemetryStatsData
} from '@/components/admin/AdminOverviewSection';
import {
  UserManagementSection,
  AdminUserRecord
} from '@/components/admin/UserManagementSection';
import {
  AuditLogSection,
  AuditLogEntry
} from '@/components/admin/AuditLogSection';
import {
  ComplianceOversightSection,
  ComplianceOverviewData
} from '@/components/admin/ComplianceOversightSection';

// Calibrated Demonstration Fallback Datasets (used only when backend is unreachable or empty)
const DEMO_OVERVIEW_DATA: AdminOverviewData = {
  users: {
    total: 142,
    byRole: {
      student: 98,
      parent: 24,
      teacher: 12,
      researcher: 5,
      admin: 3
    },
    byStatus: {
      active: 132,
      pending_consent: 8,
      suspended: 2
    }
  },
  classrooms: {
    total: 8
  },
  sessions: {
    total: 486,
    active: 14,
    completed: 452,
    abandoned: 20
  },
  telemetry: {
    totalAttempts: 3240
  },
  systemHealth: {
    status: 'healthy',
    databaseConnected: true,
    uptimeSeconds: 86400,
    memoryFootprintBytes: {
      rss: 142589952,
      heapUsed: 78643200,
      heapTotal: 104857600
    }
  },
  unsupportedMetricsNotice: [
    'Error rate requires dedicated APM infrastructure (e.g. Sentry/OpenTelemetry).',
    'Average response latency requires micro-gateway metric aggregation pipeline.'
  ]
};

const DEMO_TELEMETRY_DATA: TelemetryStatsData = {
  attempts: {
    totalLifetime: 3240,
    last24Hours: 215,
    hourlyVelocity: [
      { _id: '10:00', count: 18 },
      { _id: '11:00', count: 24 },
      { _id: '12:00', count: 32 },
      { _id: '13:00', count: 15 },
      { _id: '14:00', count: 28 },
      { _id: '15:00', count: 42 },
      { _id: '16:00', count: 36 },
      { _id: '17:00', count: 20 }
    ],
    distributionByWorld: [
      { _id: 'math_matrix', count: 1140 },
      { _id: 'logic_lab', count: 890 },
      { _id: 'spatial_station', count: 680 },
      { _id: 'memory_vault', count: 530 }
    ]
  },
  microInteractions: {
    totalLifetime: 12480,
    last24Hours: 840
  },
  adaptiveEngine: {
    totalDecisions: 742,
    last24Hours: 64,
    actionsDistribution: [
      { _id: 'increase_difficulty', count: 310 },
      { _id: 'maintain_level', count: 260 },
      { _id: 'provide_scaffold', count: 112 },
      { _id: 'decrease_difficulty', count: 60 }
    ]
  },
  unsupportedMetricsNotice: [
    'Sub-millisecond game interaction telemetry is aggregated client-side before batch ingestion.'
  ]
};

const DEMO_USERS_DATA: AdminUserRecord[] = [
  {
    _id: 'usr_001_admin',
    email: 'admin@bhanmatrix.edu',
    role: 'admin',
    status: 'active',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: 'usr_002_teacher',
    email: 'teacher.sharma@bhanmatrix.edu',
    role: 'teacher',
    status: 'active',
    createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    _id: 'usr_003_researcher',
    email: 'dr.verma@bhanmatrix.edu',
    role: 'researcher',
    status: 'active',
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 86400000).toISOString()
  },
  {
    _id: 'usr_004_parent',
    email: 'parent.mehta@bhanmatrix.edu',
    role: 'parent',
    status: 'active',
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString()
  },
  {
    _id: 'usr_005_student_active',
    email: 'explorer.aarav@bhanmatrix.edu',
    role: 'student',
    status: 'active',
    createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 3600000).toISOString()
  },
  {
    _id: 'usr_006_student_pending',
    email: 'student.diya@bhanmatrix.edu',
    role: 'student',
    status: 'pending_consent',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    _id: 'usr_007_student_suspended',
    email: 'student.kavya@bhanmatrix.edu',
    role: 'student',
    status: 'suspended',
    createdAt: new Date(Date.now() - 18 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString()
  }
];

const DEMO_AUDIT_DATA: AuditLogEntry[] = [
  {
    _id: 'aud_001',
    actorRole: 'admin',
    action: 'ADMIN_USER_STATUS_CHANGE',
    targetResource: 'users',
    resourceId: 'usr_007_student_suspended',
    ipAddress: '127.0.0.1',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    status: 'success',
    details: {
      targetUserId: 'usr_007_student_suspended',
      previousStatus: 'active',
      newStatus: 'suspended',
      reason: 'Guardian consent verification pending compliance review'
    },
    timestamp: new Date(Date.now() - 3600000).toISOString()
  },
  {
    _id: 'aud_002',
    actorRole: 'guardian',
    action: 'GUARDIAN_CONSENT_GRANTED',
    targetResource: 'consent_records',
    resourceId: 'con_084_verified',
    ipAddress: '192.168.1.42',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_5)',
    status: 'success',
    details: {
      studentId: 'usr_005_student_active',
      statutoryFramework: 'DPDP_2023',
      verificationMethod: 'digilocker'
    },
    timestamp: new Date(Date.now() - 7200000).toISOString()
  },
  {
    _id: 'aud_003',
    actorRole: 'system',
    action: 'SECURITY_TOKEN_REVOCATION',
    targetResource: 'auth_tokens',
    resourceId: 'usr_007_student_suspended',
    ipAddress: '127.0.0.1',
    status: 'success',
    details: {
      userId: 'usr_007_student_suspended',
      trigger: 'SUSPENSION_EVENT'
    },
    timestamp: new Date(Date.now() - 3600000).toISOString()
  },
  {
    _id: 'aud_004',
    actorRole: 'anonymous',
    action: 'ADMIN_ROUTE_UNAUTHORIZED_ACCESS',
    targetResource: 'admin/audit-logs',
    ipAddress: '10.0.0.99',
    userAgent: 'PostmanRuntime/7.32.3',
    status: 'blocked',
    details: {
      reason: 'ROLE_GUARD_REJECTION_NON_ADMIN'
    },
    timestamp: new Date(Date.now() - 14400000).toISOString()
  }
];

const DEMO_COMPLIANCE_DATA: ComplianceOverviewData = {
  consentSummary: {
    total: 104,
    granted: 94,
    pending: 8,
    revoked: 2
  },
  frameworkDistribution: [
    { _id: 'DPDP_2023', count: 72 },
    { _id: 'COPPA', count: 24 },
    { _id: 'GDPR_K', count: 8 }
  ],
  verificationMethodDistribution: [
    { _id: 'digilocker', count: 48 },
    { _id: 'email_verification', count: 36 },
    { _id: 'aadhaar_offline', count: 12 },
    { _id: 'credit_card_charge', count: 8 }
  ],
  studentConsentAudit: {
    totalStudents: 98,
    active: 88,
    pendingConsent: 8,
    suspended: 2
  },
  recentRevocations: [
    {
      _id: 'rev_001',
      studentId: 'usr_007_student_suspended',
      guardianEmail: 'guardian.kavya@example.com',
      revokedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      termsVersion: 'v2.1',
      consentType: 'guardian_delegation'
    },
    {
      _id: 'rev_002',
      studentId: 'usr_099_expired',
      guardianEmail: 'parent.verma@example.com',
      revokedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
      termsVersion: 'v2.0',
      consentType: 'guardian_delegation'
    }
  ],
  statutoryFrameworks: [
    'Digital Personal Data Protection Act 2023 (Section 9 - Obligations relating to processing of personal data of children)',
    'Children\'s Online Privacy Protection Act (COPPA, 16 CFR Part 312)',
    'GDPR Article 8 (Specific conditions applicable to child\'s consent in relation to information society services)'
  ]
};

function extractAuditLogsPayload(
  res: any
): { logs: AuditLogEntry[]; pagination: { total: number; page: number; limit: number; pages: number } } | null {
  if (!res?.success || !res?.data) {
    return null;
  }

  // Backend returns `{ data: AuditLogEntry[], pagination }` when `page` is set,
  // or `{ data: { logs, pagination } }` in wrapped mocks.
  const logs = Array.isArray(res.data)
    ? res.data
    : Array.isArray(res.data.logs)
      ? res.data.logs
      : null;

  if (!logs) {
    return null;
  }

  const rawPagination = res.pagination || res.data.pagination || {};
  return {
    logs,
    pagination: {
      total: Number(rawPagination.total ?? logs.length),
      page: Number(rawPagination.page ?? 1),
      limit: Number(rawPagination.limit ?? 10),
      pages: Number(rawPagination.pages ?? 1)
    }
  };
}

export default function AdminDeckPage() {
  const { user } = useAuth();
  const { activeTab, setActiveTab } = useDashboardTab();

  // Primary State
  const [currentTab, setCurrentTab] = useState<string>(activeTab);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isDemonstrationData, setIsDemonstrationData] = useState<boolean>(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Section Data States
  const [overviewData, setOverviewData] = useState<AdminOverviewData>(DEMO_OVERVIEW_DATA);
  const [telemetryData, setTelemetryData] = useState<TelemetryStatsData>(DEMO_TELEMETRY_DATA);
  const [complianceData, setComplianceData] = useState<ComplianceOverviewData>(DEMO_COMPLIANCE_DATA);

  // User Management State
  const [users, setUsers] = useState<AdminUserRecord[]>(DEMO_USERS_DATA);
  const [userPagination, setUserPagination] = useState({
    total: DEMO_USERS_DATA.length,
    page: 1,
    pages: 1
  });
  const [userFilters, setUserFilters] = useState<{ role?: string; status?: string }>({});

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(DEMO_AUDIT_DATA);
  const [auditPagination, setAuditPagination] = useState({
    total: DEMO_AUDIT_DATA.length,
    page: 1,
    limit: 10,
    pages: 1
  });
  const [auditFilters, setAuditFilters] = useState<{ action?: string; actorRole?: string; status?: string }>({});

  // Sync props tab
  useEffect(() => {
    if (activeTab && activeTab !== currentTab) {
      setCurrentTab(activeTab);
    }
  }, [activeTab, currentTab]);

  const handleTabChange = (tab: string) => {
    setCurrentTab(tab);
    if (setActiveTab) {
      setActiveTab(tab);
    }
  };

  // Fetch Users with pagination & filter
  const fetchUsers = useCallback(async (page = 1, role?: string, status?: string) => {
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '10');
      if (role && role !== 'all') params.set('role', role);
      if (status && status !== 'all') params.set('status', status);

      const res = await api.get<{ users: AdminUserRecord[]; pagination: any }>(
        `/admin/users?${params.toString()}`
      );

      if (res.success && res.data) {
        setUsers(res.data.users);
        setUserPagination({
          total: res.data.pagination.total,
          page: res.data.pagination.page,
          pages: res.data.pagination.pages
        });
      }
    } catch {
      // Keep existing users state
    }
  }, []);

  // Fetch Audit Logs with pagination & filter
  const fetchAuditLogs = useCallback(async (
    page = 1,
    action?: string,
    actorRole?: string,
    status?: string
  ) => {
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '10');
      if (action && action !== 'all') params.set('action', action);
      if (actorRole && actorRole !== 'all') params.set('actorRole', actorRole);
      if (status && status !== 'all') params.set('status', status);

      const res = await api.get<AuditLogEntry[] | { logs: AuditLogEntry[]; pagination: any }>(
        `/admin/audit-logs?${params.toString()}`
      );

      const parsed = extractAuditLogsPayload(res);
      if (parsed) {
        setAuditLogs(parsed.logs);
        setAuditPagination(parsed.pagination);
      }
    } catch {
      // Keep existing audit state
    }
  }, []);

  // Primary Fetcher
  const fetchAllData = useCallback(async () => {
    setIsRefreshing(true);
    setErrorNotice(null);
    let usedFallback = false;

    try {
      // Parallel fetch from all live backend admin endpoints
      const [
        overviewRes,
        telemetryRes,
        complianceRes,
        usersRes,
        auditRes
      ] = await Promise.allSettled([
        api.get<AdminOverviewData>('/admin/overview'),
        api.get<TelemetryStatsData>('/admin/telemetry/stats'),
        api.get<ComplianceOverviewData>('/admin/compliance/overview'),
        api.get<{ users: AdminUserRecord[]; pagination: any }>('/admin/users?page=1&limit=10'),
        api.get<AuditLogEntry[] | { logs: AuditLogEntry[]; pagination: any }>('/admin/audit-logs?page=1&limit=10')
      ]);

      // Check Overview
      if (overviewRes.status === 'fulfilled' && overviewRes.value.success && overviewRes.value.data) {
        setOverviewData(overviewRes.value.data);
      } else {
        usedFallback = true;
      }

      // Check Telemetry
      if (telemetryRes.status === 'fulfilled' && telemetryRes.value.success && telemetryRes.value.data) {
        setTelemetryData(telemetryRes.value.data);
      } else {
        usedFallback = true;
      }

      // Check Compliance
      if (complianceRes.status === 'fulfilled' && complianceRes.value.success && complianceRes.value.data) {
        setComplianceData(complianceRes.value.data);
      } else {
        usedFallback = true;
      }

      // Check Users
      if (usersRes.status === 'fulfilled' && usersRes.value.success && usersRes.value.data) {
        setUsers(usersRes.value.data.users);
        setUserPagination({
          total: usersRes.value.data.pagination.total,
          page: usersRes.value.data.pagination.page,
          pages: usersRes.value.data.pagination.pages
        });
      } else {
        usedFallback = true;
      }

      // Check Audit
      const parsedAudit =
        auditRes.status === 'fulfilled' ? extractAuditLogsPayload(auditRes.value) : null;
      if (parsedAudit) {
        setAuditLogs(parsedAudit.logs);
        setAuditPagination(parsedAudit.pagination);
      } else {
        usedFallback = true;
      }

      setIsDemonstrationData(usedFallback);
    } catch {
      setIsDemonstrationData(true);
      setErrorNotice('Backend telemetry service unreachable. Running in demonstration fallback mode.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // User section handlers
  const handleUserPageChange = (newPage: number) => {
    fetchUsers(newPage, userFilters.role, userFilters.status);
  };

  const handleUserFilterChange = (role?: string, status?: string) => {
    setUserFilters({ role, status });
    fetchUsers(1, role, status);
  };

  const handleUserStatusUpdated = () => {
    fetchUsers(userPagination.page, userFilters.role, userFilters.status);
    fetchAuditLogs(1);
    // Also refresh vitals
    api.get<AdminOverviewData>('/admin/overview').then((res) => {
      if (res.success && res.data) setOverviewData(res.data);
    });
  };

  // Audit section handlers
  const handleAuditPageChange = (newPage: number) => {
    fetchAuditLogs(newPage, auditFilters.action, auditFilters.actorRole, auditFilters.status);
  };

  const handleAuditFilterChange = (action?: string, actorRole?: string, status?: string) => {
    setAuditFilters({ action, actorRole, status });
    fetchAuditLogs(1, action, actorRole, status);
  };

  return (
    <div className="space-y-6">
      {/* Top Deck Sub-Header & Live Status Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Administrator Control Deck
            </h1>
            {isDemonstrationData ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                <Sparkles className="w-3.5 h-3.5" />
                DEMONSTRATION DATA
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                LIVE PRODUCTION TELEMETRY
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            System governance, multi-tenant RBAC enforcement, DPDP / COPPA statutory audit, and adaptive engine monitoring.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchAllData()}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-rose-400' : ''}`} />
            {isRefreshing ? 'Refreshing...' : 'Refresh Deck'}
          </button>
        </div>
      </div>

      {/* Demonstration Notice Alert (if live backend offline or empty) */}
      {isDemonstrationData && (
        <div className="p-3.5 bg-amber-950/30 border border-amber-500/40 rounded-xl flex items-start gap-3 text-amber-300 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold text-amber-200">Demonstration Telemetry Active:</span>{' '}
            Live metrics from backend endpoints (<code className="text-amber-300">/admin/overview</code>, <code className="text-amber-300">/admin/telemetry/stats</code>) were either empty or unauthenticated in this session. The deck is populated with calibrated demonstration telemetry conforming strictly to the platform schema.
          </div>
        </div>
      )}

      {/* Active Tab View */}
      {currentTab === 'overview' && (
        <AdminOverviewSection
          overviewData={overviewData}
          telemetryData={telemetryData}
          isDemonstrationData={isDemonstrationData}
        />
      )}

      {currentTab === 'telemetry' && (
        <AdminOverviewSection
          overviewData={overviewData}
          telemetryData={telemetryData}
          isDemonstrationData={isDemonstrationData}
        />
      )}

      {currentTab === 'users' && (
        <UserManagementSection
          users={users}
          pagination={userPagination}
          onPageChange={handleUserPageChange}
          onFilterChange={handleUserFilterChange}
          onUserStatusUpdated={handleUserStatusUpdated}
          currentAdminId={user?.id}
        />
      )}

      {currentTab === 'audit' && (
        <AuditLogSection
          logs={auditLogs}
          pagination={auditPagination}
          onPageChange={handleAuditPageChange}
          onFilterChange={handleAuditFilterChange}
        />
      )}

      {currentTab === 'compliance' && (
        <ComplianceOversightSection complianceData={complianceData} />
      )}
    </div>
  );
}
