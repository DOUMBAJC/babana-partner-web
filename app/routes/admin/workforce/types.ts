export interface WorkforceUserStat {
  user_id: string;
  user_name: string;
  role: string;
  account_status: string;
  total: number;
  activated: number;
  rejected: number;
  pending: number;
}

export interface WorkforceRoleStat {
  role: string;
  count: number;
  active: number;
  pending: number;
  suspended: number;
}

export interface WorkforceStats {
  total: number;
  active: number;
  pending: number;
  suspended: number;
  by_role: WorkforceRoleStat[];
  performers: WorkforceUserStat[];
  inactive: Array<{
    user_id: string;
    user_name: string;
    role: string;
    account_status: string;
  }>;
}

export interface WorkforceLoaderData {
  user: any;
  hasAccess: boolean;
  error: string | null;
  stats: WorkforceStats | null;
}
