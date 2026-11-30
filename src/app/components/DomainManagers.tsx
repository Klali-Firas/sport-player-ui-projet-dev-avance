"use client";

import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Building2, ClipboardList, Dumbbell, Loader2, Package, Pencil, Plus, Trash2, Users, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import {
    Achievement,
    AchievementLevel,
    AchievementRequest,
    Equipment,
    EquipmentRequest,
    EquipmentStatus,
    Facility,
    FacilityRequest,
    FacilityStatus,
    RecipientType,
    Regulation,
    RegulationRequest,
    RegulationStatus,
    Player,
    SportCategory,
    SportCategoryRequest,
    Staff,
    StaffRequest,
    StaffRole,
    Team,
} from "@/types";
import {
    AchievementApi,
    EquipmentApi,
    FacilityApi,
    PlayerApi,
    RegulationApi,
    SportCategoryApi,
    StaffApi,
    TeamApi,
} from "@/lib/api";

type FormValues = Record<string, string>;
type FieldType = "text" | "email" | "tel" | "url" | "date" | "number" | "select" | "textarea";

interface FieldDefinition {
    name: string;
    label: string;
    type?: FieldType;
    optional?: boolean;
    min?: number;
    placeholder?: string;
    defaultValue?: string;
    options?: readonly string[];
    emptyLabel?: string;
    optionsLookupKey?: string;
    resetFieldsOnChange?: string[];
}

interface LookupOption {
    value: string;
    label: string;
}

interface ResourceApi<Item, Request> {
    getAll: () => Promise<Item[]>;
    create: (data: Request) => Promise<Item>;
    update: (id: number, data: Request) => Promise<Item>;
    delete: (id: number) => Promise<void>;
}

interface ResourceManagerProps<Item extends { id: number }, Request> {
    title: string;
    singular: string;
    icon: LucideIcon;
    iconClass: string;
    fields: FieldDefinition[];
    api: ResourceApi<Item, Request>;
    toRequest: (values: FormValues) => Request;
    toFormValues: (item: Item) => FormValues;
    getTitle: (item: Item) => string;
    getDetails: (item: Item) => string;
    lookupOptions?: Record<string, readonly LookupOption[]>;
    lookupRefresh?: Record<string, () => Promise<void>>;
}

const fieldClass =
    "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none transition " +
    "placeholder:text-slate-500 focus:border-sky-400/60 focus:bg-white/10 focus:ring-2 focus:ring-sky-500/20";

function blankValues(fields: FieldDefinition[]): FormValues {
    return fields.reduce<FormValues>((values, field) => {
        values[field.name] = field.defaultValue ??
            (field.type === "select" && !field.optional && !field.optionsLookupKey ? field.options?.[0] ?? "" : "");
        return values;
    }, {});
}

function useLookupOptions<Item extends { id: number }>(
    label: string,
    load: () => Promise<Item[]>,
    getLabel: (item: Item) => string,
) {
    const [items, setItems] = useState<Item[]>([]);
    const refresh = useCallback(async () => {
        try {
            setItems(await load());
        } catch (error) {
            console.error(error);
            toast.error(error instanceof Error ? error.message : `Could not load ${label.toLowerCase()}.`);
        }
    }, [label, load]);

    useEffect(() => {
        let cancelled = false;
        load()
            .then((data) => {
                if (!cancelled) setItems(data);
            })
            .catch((error: unknown) => {
                if (!cancelled) {
                    console.error(error);
                    toast.error(error instanceof Error ? error.message : `Could not load ${label.toLowerCase()}.`);
                }
            });
        return () => { cancelled = true; };
    }, [label, load]);

    return {
        items,
        options: items.map((item) => ({ value: item.id.toString(), label: getLabel(item) })),
        refresh,
    };
}

function ResourceManager<Item extends { id: number }, Request>({
    title,
    singular,
    icon: Icon,
    iconClass,
    fields,
    api,
    toRequest,
    toFormValues,
    getTitle,
    getDetails,
    lookupOptions = {},
    lookupRefresh = {},
}: ResourceManagerProps<Item, Request>) {
    const [items, setItems] = useState<Item[]>([]);
    const [values, setValues] = useState<FormValues>(() => blankValues(fields));
    const [editingId, setEditingId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    useEffect(() => {
        let cancelled = false;
        api.getAll()
            .then((data) => {
                if (!cancelled) setItems(data);
            })
            .catch((error: unknown) => {
                if (!cancelled) {
                    console.error(error);
                    toast.error(error instanceof Error ? error.message : `Could not load ${title.toLowerCase()}.`);
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, [api, title]);

    const resetForm = () => {
        setEditingId(null);
        setValues(blankValues(fields));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSaving(true);
        try {
            const request = toRequest(values);
            if (editingId === null) {
                const created = await api.create(request);
                setItems((current) => [created, ...current]);
                toast.success(`${singular} created.`);
            } else {
                const updated = await api.update(editingId, request);
                setItems((current) => current.map((item) => item.id === editingId ? updated : item));
                toast.success(`${singular} updated.`);
            }
            resetForm();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : `Could not save ${singular.toLowerCase()}.`);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        setDeletingId(id);
        try {
            await api.delete(id);
            setItems((current) => current.filter((item) => item.id !== id));
            if (editingId === id) resetForm();
            toast.success(`${singular} deleted.`);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : `Could not delete ${singular.toLowerCase()}.`);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div>
            <form onSubmit={handleSubmit} className="mb-5 space-y-3">
                {fields.map((field) => {
                    const common = {
                        id: `${title}-${field.name}`,
                        name: field.name,
                        value: values[field.name] ?? "",
                        required: !field.optional,
                        onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
                            const value = event.target.value;
                            setValues((current) => {
                                const next = { ...current, [field.name]: value };
                                field.resetFieldsOnChange?.forEach((name) => { next[name] = ""; });
                                return next;
                            });
                        },
                        className: fieldClass,
                    };

                    return (
                        <label key={field.name} htmlFor={`${title}-${field.name}`} className="block space-y-1.5">
                            <span className="text-xs font-medium text-slate-400">{field.label}</span>
                            {field.type === "select" ? (
                                <select
                                    {...common}
                                    onFocus={() => {
                                        const key = field.optionsLookupKey
                                            ? values[field.optionsLookupKey] ?? ""
                                            : field.name;
                                        void lookupRefresh[key]?.();
                                    }}
                                >
                                    {field.emptyLabel && <option value="" className="bg-slate-900">{field.emptyLabel}</option>}
                                    {(field.optionsLookupKey
                                        ? lookupOptions[values[field.optionsLookupKey] ?? ""]
                                        : lookupOptions[field.name]
                                    )?.map((option) => (
                                        <option key={option.value} value={option.value} className="bg-slate-900">{option.label}</option>
                                    )) ?? field.options?.map((option) => (
                                        <option key={option} value={option} className="bg-slate-900">{option}</option>
                                    ))}
                                </select>
                            ) : field.type === "textarea" ? (
                                <textarea {...common} rows={3} placeholder={field.placeholder} className={`${fieldClass} resize-y`} />
                            ) : (
                                <input
                                    {...common}
                                    type={field.type ?? "text"}
                                    min={field.type === "number" ? field.min : undefined}
                                    placeholder={field.placeholder}
                                />
                            )}
                        </label>
                    );
                })}
                <div className="flex gap-2">
                    <motion.button
                        type="submit"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        disabled={saving}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400
                         px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 disabled:opacity-50"
                    >
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editingId === null ? <Plus className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
                        {editingId === null ? `Add ${singular}` : `Save ${singular}`}
                    </motion.button>
                    {editingId !== null && (
                        <button type="button" onClick={resetForm} className="rounded-xl border border-white/10 px-3 text-slate-400 hover:text-white" aria-label="Cancel edit">
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </form>

            {loading ? (
                <ul className="space-y-2">
                    {[0, 1, 2].map((index) => <li key={index} className="shimmer h-16 rounded-xl" />)}
                </ul>
            ) : items.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 py-8 text-center">
                    <Icon className={`mx-auto mb-2 h-6 w-6 ${iconClass}`} />
                    <p className="text-sm text-slate-500">No {title.toLowerCase()} yet.</p>
                </div>
            ) : (
                <ul className="max-h-[22rem] space-y-2 overflow-y-auto pr-1">
                    <AnimatePresence initial={false}>
                        {items.map((item) => (
                            <motion.li
                                key={item.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -18 }}
                                className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3 hover:bg-white/10"
                            >
                                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconClass}`} />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-slate-100">{getTitle(item)}</p>
                                    <p className="mt-1 whitespace-pre-wrap break-words text-xs text-slate-400">{getDetails(item)}</p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingId(item.id);
                                            setValues(toFormValues(item));
                                        }}
                                        className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                                        aria-label={`Edit ${getTitle(item)}`}
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => void handleDelete(item.id)}
                                        disabled={deletingId === item.id}
                                        className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
                                        aria-label={`Delete ${getTitle(item)}`}
                                    >
                                        {deletingId === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                                    </button>
                                </div>
                            </motion.li>
                        ))}
                    </AnimatePresence>
                </ul>
            )}
        </div>
    );
}

const STAFF_ROLES: StaffRole[] = ["TECHNICAL", "ADMINISTRATIVE", "MEDICAL"];
const EQUIPMENT_STATUSES: EquipmentStatus[] = ["AVAILABLE", "IN_USE", "MAINTENANCE", "RETIRED"];
const FACILITY_STATUSES: FacilityStatus[] = ["OPERATIONAL", "MAINTENANCE", "CLOSED"];
const ACHIEVEMENT_LEVELS: AchievementLevel[] = ["BRONZE", "SILVER", "GOLD", "PLATINUM"];
const RECIPIENT_TYPES: RecipientType[] = ["PLAYER", "TEAM", "STAFF"];
const REGULATION_STATUSES: RegulationStatus[] = ["DRAFT", "ACTIVE", "ARCHIVED"];

const categoryFields: FieldDefinition[] = [
    { name: "name", label: "Name", placeholder: "e.g. Football" },
    { name: "subCategory", label: "Subcategory (optional)", optional: true, placeholder: "e.g. Indoor" },
];

export function SportCategoryManager() {
    return (
        <ResourceManager<SportCategory, SportCategoryRequest>
            title="Sport categories" singular="Category" icon={Dumbbell} iconClass="text-amber-300"
            fields={categoryFields} api={SportCategoryApi}
            toRequest={(values) => ({ name: values.name.trim(), subCategory: values.subCategory.trim() || undefined })}
            toFormValues={(item) => ({ name: item.name, subCategory: item.subCategory ?? "" })}
            getTitle={(item) => item.name}
            getDetails={(item) => item.subCategory || "No subcategory"}
        />
    );
}

const staffFields: FieldDefinition[] = [
    { name: "firstName", label: "First name" },
    { name: "lastName", label: "Last name" },
    { name: "email", label: "Email", type: "email" },
    { name: "phone", label: "Phone (optional)", type: "tel", optional: true },
    { name: "role", label: "Role", type: "select", options: STAFF_ROLES },
    { name: "teamId", label: "Team (optional)", type: "select", optional: true, emptyLabel: "No team" },
];

function optionalNumber(value: string): number | undefined {
    return value.trim() ? Number(value) : undefined;
}

export function StaffManager() {
    const { items: teams, options: teamOptions, refresh: refreshTeams } = useLookupOptions<Team>(
        "teams",
        TeamApi.getAll,
        (team) => team.name,
    );

    return (
        <ResourceManager<Staff, StaffRequest>
            title="Staff" singular="Staff member" icon={Users} iconClass="text-emerald-300"
            fields={staffFields} api={StaffApi} lookupOptions={{ teamId: teamOptions }} lookupRefresh={{ teamId: refreshTeams }}
            toRequest={(values) => ({
                firstName: values.firstName.trim(),
                lastName: values.lastName.trim(),
                email: values.email.trim(),
                phone: values.phone.trim() || undefined,
                role: values.role as StaffRole,
                teamId: optionalNumber(values.teamId),
            })}
            toFormValues={(item) => ({
                firstName: item.firstName,
                lastName: item.lastName,
                email: item.email,
                phone: item.phone ?? "",
                role: item.role,
                teamId: item.teamId?.toString() ?? "",
            })}
            getTitle={(item) => `${item.firstName} ${item.lastName}`}
            getDetails={(item) => [
                item.role,
                item.email,
                item.teamId ? teams.find((team) => team.id === item.teamId)?.name ?? "Team unavailable" : "No team",
            ].join(" · ")}
        />
    );
}

const equipmentFields: FieldDefinition[] = [
    { name: "name", label: "Name" },
    { name: "category", label: "Category" },
    { name: "quantity", label: "Quantity", type: "number", min: 0, defaultValue: "0" },
    { name: "status", label: "Status", type: "select", options: EQUIPMENT_STATUSES },
    { name: "location", label: "Location (optional)", optional: true },
    { name: "facilityId", label: "Facility (optional)", type: "select", optional: true, emptyLabel: "No facility" },
];

export function EquipmentManager() {
    const { items: facilities, options: facilityOptions, refresh: refreshFacilities } = useLookupOptions<Facility>(
        "facilities",
        FacilityApi.getAll,
        (facility) => facility.name,
    );

    return (
        <ResourceManager<Equipment, EquipmentRequest>
            title="Equipment" singular="Equipment" icon={Package} iconClass="text-orange-300"
            fields={equipmentFields} api={EquipmentApi}
            lookupOptions={{ facilityId: facilityOptions }} lookupRefresh={{ facilityId: refreshFacilities }}
            toRequest={(values) => ({
                name: values.name.trim(),
                category: values.category.trim(),
                quantity: Number(values.quantity),
                status: values.status as EquipmentStatus,
                location: values.location.trim() || undefined,
                facilityId: optionalNumber(values.facilityId),
            })}
            toFormValues={(item) => ({
                name: item.name,
                category: item.category,
                quantity: item.quantity.toString(),
                status: item.status,
                location: item.location ?? "",
                facilityId: item.facilityId?.toString() ?? "",
            })}
            getTitle={(item) => item.name}
            getDetails={(item) => [
                item.category, `${item.quantity} units`, item.status, item.location || "",
                item.facilityId ? facilities.find((facility) => facility.id === item.facilityId)?.name ?? "Facility unavailable" : "",
            ].filter(Boolean).join(" · ")}
        />
    );
}

const facilityFields: FieldDefinition[] = [
    { name: "name", label: "Name" },
    { name: "type", label: "Type", placeholder: "e.g. Stadium" },
    { name: "address", label: "Address" },
    { name: "status", label: "Status", type: "select", options: FACILITY_STATUSES },
    { name: "capacity", label: "Capacity", type: "number", min: 0, defaultValue: "0" },
];

export function FacilityManager() {
    return (
        <ResourceManager<Facility, FacilityRequest>
            title="Facilities" singular="Facility" icon={Building2} iconClass="text-blue-300"
            fields={facilityFields} api={FacilityApi}
            toRequest={(values) => ({
                name: values.name.trim(),
                type: values.type.trim(),
                address: values.address.trim(),
                status: values.status as FacilityStatus,
                capacity: Number(values.capacity),
            })}
            toFormValues={(item) => ({
                name: item.name,
                type: item.type,
                address: item.address,
                status: item.status,
                capacity: item.capacity.toString(),
            })}
            getTitle={(item) => item.name}
            getDetails={(item) => `${item.type} · ${item.status} · ${item.capacity.toLocaleString()} capacity · ${item.address}`}
        />
    );
}

const achievementFields: FieldDefinition[] = [
    { name: "title", label: "Title" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "level", label: "Level", type: "select", options: ACHIEVEMENT_LEVELS },
    { name: "awardedAt", label: "Awarded on", type: "date" },
    { name: "recipientType", label: "Recipient type", type: "select", options: RECIPIENT_TYPES, resetFieldsOnChange: ["recipientId"] },
    { name: "recipientId", label: "Recipient", type: "select", optionsLookupKey: "recipientType", emptyLabel: "Select a recipient..." },
];

export function AchievementManager() {
    const { options: playerOptions, refresh: refreshPlayers } = useLookupOptions<Player>(
        "players",
        PlayerApi.getAll,
        (player) => `${player.firstName} ${player.lastName}`,
    );
    const { options: teamOptions, refresh: refreshTeams } = useLookupOptions<Team>(
        "teams",
        TeamApi.getAll,
        (team) => team.name,
    );
    const { options: staffOptions, refresh: refreshStaff } = useLookupOptions<Staff>(
        "staff",
        StaffApi.getAll,
        (staff) => `${staff.firstName} ${staff.lastName}`,
    );
    const recipientOptions = {
        PLAYER: playerOptions,
        TEAM: teamOptions,
        STAFF: staffOptions,
    };

    return (
        <ResourceManager<Achievement, AchievementRequest>
            title="Achievements" singular="Achievement" icon={Award} iconClass="text-yellow-300"
            fields={achievementFields} api={AchievementApi} lookupOptions={recipientOptions}
            lookupRefresh={{ PLAYER: refreshPlayers, TEAM: refreshTeams, STAFF: refreshStaff }}
            toRequest={(values) => ({
                title: values.title.trim(),
                description: values.description.trim(),
                level: values.level as AchievementLevel,
                awardedAt: values.awardedAt,
                recipientType: values.recipientType as RecipientType,
                recipientId: Number(values.recipientId),
            })}
            toFormValues={(item) => ({
                title: item.title,
                description: item.description,
                level: item.level,
                awardedAt: item.awardedAt,
                recipientType: item.recipientType,
                recipientId: item.recipientId.toString(),
            })}
            getTitle={(item) => item.title}
            getDetails={(item) => {
                const recipient = recipientOptions[item.recipientType].find((option) => option.value === item.recipientId.toString());
                return `${item.level} · ${item.recipientType}: ${recipient?.label ?? "Recipient unavailable"} · ${item.awardedAt} · ${item.description}`;
            }}
        />
    );
}

const regulationFields: FieldDefinition[] = [
    { name: "title", label: "Title" },
    { name: "summary", label: "Summary", type: "textarea" },
    { name: "category", label: "Category" },
    { name: "jurisdiction", label: "Jurisdiction" },
    { name: "effectiveDate", label: "Effective date", type: "date" },
    { name: "reviewDate", label: "Review date (optional)", type: "date", optional: true },
    { name: "documentUrl", label: "Document URL (optional)", type: "url", optional: true },
    { name: "status", label: "Status", type: "select", options: REGULATION_STATUSES },
];

export function RegulationManager() {
    return (
        <ResourceManager<Regulation, RegulationRequest>
            title="Regulations" singular="Regulation" icon={ClipboardList} iconClass="text-purple-300"
            fields={regulationFields} api={RegulationApi}
            toRequest={(values) => ({
                title: values.title.trim(),
                summary: values.summary.trim(),
                category: values.category.trim(),
                jurisdiction: values.jurisdiction.trim(),
                effectiveDate: values.effectiveDate,
                reviewDate: values.reviewDate || undefined,
                documentUrl: values.documentUrl.trim() || undefined,
                status: values.status as RegulationStatus,
            })}
            toFormValues={(item) => ({
                title: item.title,
                summary: item.summary,
                category: item.category,
                jurisdiction: item.jurisdiction,
                effectiveDate: item.effectiveDate,
                reviewDate: item.reviewDate ?? "",
                documentUrl: item.documentUrl ?? "",
                status: item.status,
            })}
            getTitle={(item) => item.title}
            getDetails={(item) => `${item.status} · ${item.category} · ${item.jurisdiction} · Effective ${item.effectiveDate}`}
        />
    );
}
