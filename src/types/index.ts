// These MUST exactly match the Java Records in your Spring Boot Application Layer

export interface Team {
    id: number;
    name: string;
    sportCategoryId: number | null;
}

export interface Player {
    id: number;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    position: string; // "GOALKEEPER", "FORWARD", etc.
    teamId: number;
}

export interface CreatePlayerRequest {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    position: string;
    teamId: number;
}

export interface CreateTeamRequest {
    name: string;
    sportCategoryId: number | null;
}
export type CompetitionType = "INTERNATIONAL" | "REGIONAL" | "NATIONAL";

export interface Competition {
    id: number;
    name: string;
    startDate: string;
    endDate: string;
    type: CompetitionType;
}

export interface CreateCompetitionRequest {
    name: string;
    startDate: string;
    endDate: string;
    type: CompetitionType;
}

export interface RegisterTeamRequest {
    teamId: number;
}

export type TrainingType = "CARDIO" | "STRENGTH" | "TACTICAL" | "RECOVERY";
export type Intensity = "LOW" | "MEDIUM" | "HIGH";

export interface TrainingResponse {
    id: number;
    playerId: number | null;
    type: TrainingType;
    intensity: Intensity;
    durationMinutes: number;
    scheduledDate: string | null;
    notes: string | null;
}

export interface CreateTrainingRequest {
    type: TrainingType;
    intensity: Intensity;
    durationMinutes: number;
    notes: string;
}

export interface ScheduleTrainingRequest extends CreateTrainingRequest {
    playerId: number;
    scheduledDate: string;
}

export interface SportCategory {
    id: number;
    name: string;
    subCategory?: string | null;
}

export interface SportCategoryRequest {
    name: string;
    subCategory?: string;
}

export type StaffRole = "TECHNICAL" | "ADMINISTRATIVE" | "MEDICAL";

export interface Staff {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
    role: StaffRole;
    teamId?: number | null;
}

export interface StaffRequest {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    role: StaffRole;
    teamId?: number;
}

export type EquipmentStatus = "AVAILABLE" | "IN_USE" | "MAINTENANCE" | "RETIRED";

export interface Equipment {
    id: number;
    name: string;
    category: string;
    quantity: number;
    status: EquipmentStatus;
    location?: string | null;
    facilityId?: number | null;
}

export interface EquipmentRequest {
    name: string;
    category: string;
    quantity: number;
    status: EquipmentStatus;
    location?: string;
    facilityId?: number;
}

export type FacilityStatus = "OPERATIONAL" | "MAINTENANCE" | "CLOSED";

export interface Facility {
    id: number;
    name: string;
    type: string;
    address: string;
    status: FacilityStatus;
    capacity: number;
}

export interface FacilityRequest {
    name: string;
    type: string;
    address: string;
    status: FacilityStatus;
    capacity: number;
}

export type AchievementLevel = "BRONZE" | "SILVER" | "GOLD" | "PLATINUM";
export type RecipientType = "PLAYER" | "TEAM" | "STAFF";

export interface Achievement {
    id: number;
    title: string;
    description: string;
    level: AchievementLevel;
    awardedAt: string;
    recipientType: RecipientType;
    recipientId: number;
}

export interface AchievementRequest {
    title: string;
    description: string;
    level: AchievementLevel;
    awardedAt: string;
    recipientType: RecipientType;
    recipientId: number;
}

export type RegulationStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";

export interface Regulation {
    id: number;
    title: string;
    summary: string;
    category: string;
    jurisdiction: string;
    effectiveDate: string;
    reviewDate?: string | null;
    documentUrl?: string | null;
    status: RegulationStatus;
}

export interface RegulationRequest {
    title: string;
    summary: string;
    category: string;
    jurisdiction: string;
    effectiveDate: string;
    reviewDate?: string;
    documentUrl?: string;
    status: RegulationStatus;
}

export interface DashboardOverview {
    players: number;
    teams: number;
    staff: number;
    equipment: number;
    facilities: number;
    achievements: number;
    regulations: number;
}

export interface TeamRosterRow {
    teamId: number;
    teamName: string;
    playerCount: number;
}