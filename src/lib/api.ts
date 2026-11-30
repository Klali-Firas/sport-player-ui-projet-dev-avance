import {
    Player,
    Team,
    CreatePlayerRequest,
    CreateTeamRequest,
    CreateTrainingRequest,
    ScheduleTrainingRequest,
    TrainingResponse,
} from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Generic fetch wrapper to handle errors and headers
async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: { "Content-Type": "application/json" },
        ...options,
    });

    if (!response.ok) {
        // Try to parse the clean error JSON from Spring Boot
        const errorData = await response.json().catch(() => null);
        const message = errorData?.message || `API Error: ${response.statusText}`;
        throw new Error(message);
    }

    // Handle 204 No Content or void responses
    if (response.status === 204) return {} as T;

    return response.json();
}
// --- Team API ---
export const TeamApi = {
    getAll: () => fetchApi<Team[]>("/api/v1/teams"),
    create: (data: CreateTeamRequest) =>
        fetchApi<Team>("/api/v1/teams", {
            method: "POST",
            body: JSON.stringify(data),
        }),
};

// --- Player API ---
export const PlayerApi = {
    getAll: () => fetchApi<Player[]>("/api/v1/players"),
    create: (data: CreatePlayerRequest) =>
        fetchApi<Player>("/api/v1/players", {
            method: "POST",
            body: JSON.stringify(data),
        }),
};
import { Competition, CreateCompetitionRequest, RegisterTeamRequest } from "@/types";

// ... (keep your existing TeamApi and PlayerApi)

// --- Competition API ---
export const CompetitionApi = {
    getAll: () => fetchApi<Competition[]>("/api/v1/competitions"),
    create: (data: CreateCompetitionRequest) =>
        fetchApi<Competition>("/api/v1/competitions", {
            method: "POST",
            body: JSON.stringify(data),
        }),
    registerTeam: (compId: number, data: RegisterTeamRequest) =>
        fetchApi<void>(`/api/v1/competitions/${compId}/register`, {
            method: "POST",
            body: JSON.stringify(data),
        }),
};

// --- Training API ---
export const TrainingApi = {
    getByPlayer: (playerId: number) =>
        fetchApi<TrainingResponse[]>(`/api/v1/trainings/player/${playerId}`),
    create: (data: CreateTrainingRequest) =>
        fetchApi<TrainingResponse>("/api/v1/trainings/create", {
            method: "POST",
            body: JSON.stringify(data),
        }),
    schedule: (data: ScheduleTrainingRequest) =>
        fetchApi<TrainingResponse>("/api/v1/trainings", {
            method: "POST",
            body: JSON.stringify(data),
        }),
};