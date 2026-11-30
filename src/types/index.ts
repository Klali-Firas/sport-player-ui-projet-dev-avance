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