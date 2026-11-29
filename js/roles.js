
const TechDeskRoles = {

    async getProfile() {

        const { data, error } =
            await supabaseClient.auth.getUser();

        if (error || !data.user) {
            return null;
        }

        const { data: profile, error: profileError } =
            await supabaseClient
                .from("profiles")
                .select("id, full_name, role")
                .eq("id", data.user.id)
                .single();

        if (profileError) {
            throw profileError;
        }

        return {
            ...profile,
            email: data.user.email
        };

    },

    getDashboard(role) {

        switch (role) {

            case "admin":
                return "dashboard.html";

            case "technician":
                return "dashboard.html";

            case "employee":
                return "employee.html";

            default:
                throw new Error("Unknown user role.");

        }

    },

    async requireRole(allowedRoles) {

        const profile = await this.getProfile();

        if (!profile) {
            location.replace("index.html");
            return null;
        }

        if (!allowedRoles.includes(profile.role)) {

            location.replace(
                this.getDashboard(profile.role)
            );

            return null;

        }

        return profile;

    },

    async redirectToDashboard() {

        const profile = await this.getProfile();

        if (!profile) {
            location.replace("index.html");
            return;
        }

        location.replace(
            this.getDashboard(profile.role)
        );

    }

};
