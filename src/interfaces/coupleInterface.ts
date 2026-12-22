export type CoupleInviteStatus = "pending" | "accepted" | "canceled";

export type CoupleInvite = {
  code: string;
  inviterUid: string;
  inviterName: string;
  inviterPhoto: string | null;
  status: CoupleInviteStatus;
  expiresAtMs: number;
  coupleId: string | null;
  acceptedBy: string | null;
};

export type CoupleMember = {
  uid: string;
  name: string;
  photo: string | null;
};

export type GrowthAchievement = {
  monthKey: string;
  monthName: string;
  monthYearLabel: string;
  completedCount: number;
  totalCount: number;
  levelBefore: number;
  levelEarned: number;
};

export type CoupleGrowth = {
  level: number;
  achievements: GrowthAchievement[];
};

export type CoupleSpaceStatus = "active" | "disconnected";

export type CoupleSpace = {
  id: string;
  memberUids: string[];
  members: Record<string, CoupleMember>;
  status: CoupleSpaceStatus;
  growth: CoupleGrowth;
};

export type CoupleCodeErrorKind = "invalid" | "expired" | "self" | "alreadyConnected";

export function isInviteExpired(invite: CoupleInvite, nowMs = Date.now()): boolean {
  return invite.expiresAtMs > 0 && invite.expiresAtMs <= nowMs;
}

export function getPartnerMember(
  couple: CoupleSpace | null | undefined,
  currentUid: string | null | undefined,
): CoupleMember | null {
  if (!couple || !currentUid) return null;
  const partnerUid = couple.memberUids.find((uid) => uid !== currentUid);
  if (!partnerUid) return null;
  return couple.members[partnerUid] ?? null;
}

export function getFirstName(name: string | null | undefined, fallback: string): string {
  const first = name?.trim().split(/\s+/)[0];
  return first || fallback;
}
