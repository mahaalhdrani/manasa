import type { SharedData } from "@/types";

export interface AdminRolePermissionSummary {
    id: number;
    name: string;
    label: string;
    users_count: number;
    permissions_count: number;
    permissions_preview: string[];
}

export interface AdminPermissionGroupSummary {
    key: string;
    label: string;
    permissions_count: number;
}

export interface AdminRolesPermissionsIndexPageProps extends SharedData {
    roles: AdminRolePermissionSummary[];
    summary: {
        roles_count: number;
        permissions_count: number;
        assignments_count: number;
    };
    permission_groups: AdminPermissionGroupSummary[];
}

export interface AdminRolePermissionEditGroup {
    key: string;
    label: string;
    permissions: Array<{
        name: string;
        label: string;
        selected: boolean;
        roles_count: number;
    }>;
}

export interface AdminRolePermissionEditPageProps extends SharedData {
    role: {
        id: number;
        name: string;
        label: string;
        users_count: number;
        selected_permissions: string[];
    };
    permission_groups: AdminRolePermissionEditGroup[];
}
