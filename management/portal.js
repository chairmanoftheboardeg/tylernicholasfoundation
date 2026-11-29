import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.112.2/+esm";
import { CONFIG } from "./config.js";

const $ = (id) => document.getElementById(id);
let supabase;
let enrollmentId = null;
let busy = false;
let sessionEpoch = 0;

function notify(message = "", type = "") {
    const node = $("notification");
    node.textContent = message;
    node.className = `notification ${type}`.trim();
}

function unwrap(result) {
    if (result?.error) throw result.error;
    return result?.data;
}

function setHidden(id, state) {
    $(id).hidden = state;
}

function hideAuthViews() {
    setHidden("login-form", true);
    setHidden("mfa-setup", true);
    setHidden("mfa-form", true);
}

function showLogin() {
    $("auth-screen").hidden = false;
    $("portal").hidden = true;
    hideAuthViews();
    setHidden("login-form", false);
    setHidden("auth-signout", true);
    clearEnrollment();
}

function showMfaSetup() {
    $("auth-screen").hidden = false;
    $("portal").hidden = true;
    hideAuthViews();
    setHidden("mfa-setup", false);
    setHidden("auth-signout", false);
}

function showMfaChallenge(factors) {
    $("auth-screen").hidden = false;
    $("portal").hidden = true;
    hideAuthViews();
    const select = $("factor-select");
    select.replaceChildren();
    factors.forEach((factor, index) => {
        const option = document.createElement("option");
        option.value = factor.id;
        option.textContent = factor.friendly_name || `Authenticator ${index + 1}`;
        select.append(option);
    });
    setHidden("mfa-form", false);
    setHidden("auth-signout", false);
}

function clearEnrollment() {
    enrollmentId = null;
    $("setup-secret").textContent = "";
    $("mfa-qr").src = "";
    $("mfa-qr").hidden = true;
    $("setup-details").hidden = true;
    $("enroll-code").value = "";
    $("enroll-button").hidden = false;
}

function initializeClient() {
    const url = CONFIG.SUPABASE_URL.replace(/\/$/, "");
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) {
        throw new Error("Supabase URL must be the base project URL, not the /rest/v1 endpoint.");
    }
    if (!CONFIG.SUPABASE_KEY || CONFIG.SUPABASE_KEY.startsWith("sb_secret_")) {
        throw new Error("Use a publishable or anon key only.");
    }

    supabase = createClient(url, CONFIG.SUPABASE_KEY, {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
            storage: window.sessionStorage,
            storageKey: "tnf-management-auth"
        }
    });
}

async function run(task) {
    if (busy) return;
    busy = true;
    document.querySelectorAll("button, input, select, textarea").forEach(el => el.disabled = true);
    notify("");
    try {
        await task();
    } catch (error) {
        console.error(error);
        notify(error?.message || "The request could not be completed.", "error");
    } finally {
        document.querySelectorAll("button, input, select, textarea").forEach(el => el.disabled = false);
        busy = false;
    }
}

async function hasPermission(code) {
    try {
        return unwrap(await supabase.rpc("tnf_has_permission", { p_code: code })) === true;
    } catch {
        return false;
    }
}

async function getStaffProfile() {
    const result = await supabase.rpc("tnf_my_profile");
    const data = unwrap(result);
    if (Array.isArray(data)) return data[0] || null;
    return data || null;
}

async function checkAccess() {
    const user = unwrap(await supabase.auth.getUser()).user;
    if (!user) throw new Error("Authentication required.");

    const profile = await getStaffProfile();
    if (!profile || profile.active !== true) {
        throw new Error("Your Foundation account is not authorised.");
    }

    const assurance = unwrap(await supabase.auth.mfa.getAuthenticatorAssuranceLevel());
    return { user, profile, assurance };
}

async function routeSession() {
    const currentEpoch = ++sessionEpoch;
    const sessionResult = unwrap(await supabase.auth.getSession());
    if (!sessionResult.session) {
        showLogin();
        return;
    }

    const { user, profile, assurance } = await checkAccess();
    if (currentEpoch !== sessionEpoch) return;

    if (assurance.currentLevel === "aal2") {
        await loadDashboard(user, profile, currentEpoch);
        if (currentEpoch !== sessionEpoch) return;
        $("auth-screen").hidden = true;
        $("portal").hidden = false;
        showPage("overview");
        notify("");
        return;
    }

    const factors = unwrap(await supabase.auth.mfa.listFactors());
    const verified = (factors?.totp || []).filter(x => x.status === "verified");
    if (verified.length) showMfaChallenge(verified);
    else showMfaSetup();
}

function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat("en-GB", {
        timeZone: CONFIG.TIMEZONE,
        dateStyle: "medium",
        timeStyle: "short"
    }).format(date);
}

function updateClock() {
    $("seychelles-clock").textContent = `${formatDate(new Date())} · Seychelles`;
}

async function countRows(table, column = "id", filter = null) {
    let query = supabase.from(table).select(column, { count: "exact", head: true });
    if (filter) query = query.eq(filter.column, filter.value);
    const { count, error } = await query;
    if (error) return "—";
    return count ?? 0;
}

function addStat(label, value) {
    const card = document.createElement("div");
    card.className = "stat-card";
    card.innerHTML = `<span class="stat-label">${label}</span><strong class="stat-value">${value}</strong>`;
    $("statistics").append(card);
}

async function loadActivity(epoch) {
    const panel = $("activity-panel");
    const body = $("activity-body");
    body.replaceChildren();

    try {
        const logs = unwrap(await supabase.rpc("tnf_read_audit", { p_limit: 10 }));
        if (epoch !== sessionEpoch) return;
        if (!Array.isArray(logs) || !logs.length) {
            const row = document.createElement("tr");
            row.innerHTML = '<td colspan="3">No recent activity.</td>';
            body.append(row);
            panel.hidden = false;
            return;
        }

        logs.forEach(log => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${log.operation || "—"}</td>
                <td>${log.table_name || "—"}</td>
                <td>${formatDate(log.happened_at)}</td>
            `;
            body.append(row);
        });
        panel.hidden = false;
    } catch {
        panel.hidden = true;
    }
}

async function loadDashboard(user, profile, epoch) {
    const permissions = {
        contentRead: await hasPermission("content.read"),
        contentEdit: await hasPermission("content.edit"),
        applicationsRead: await hasPermission("applications.read"),
        communicationsRead: await hasPermission("communications.read"),
        auditRead: await hasPermission("audit.read")
    };

    $("statistics").replaceChildren();

    const jobs = [];
    if (permissions.contentRead || permissions.contentEdit) {
        jobs.push(countRows("tnf_published_content", "item_id").then(v => ["Published content", v]));
        jobs.push(countRows("tnf_content_revisions", "id", { column: "status", value: "draft" }).then(v => ["Draft revisions", v]));
    }
    if (permissions.applicationsRead) jobs.push(countRows("tnf_applications").then(v => ["Applications", v]));
    if (permissions.communicationsRead) jobs.push(countRows("tnf_enquiries").then(v => ["Enquiries", v]));
    if (!jobs.length) jobs.push(Promise.resolve(["Secure session", "Active"]));

    const results = await Promise.all(jobs);
    if (epoch !== sessionEpoch) return;

    results.forEach(([label, value]) => addStat(label, value));

    const displayName = profile.display_name || user.email || "Staff Member";
    $("welcome-title").textContent = `Welcome back, ${displayName}.`;
    $("account-name").textContent = displayName;
    $("account-email").textContent = user.email || "—";
    $("sidebar-name").textContent = displayName;

    const roleText = [profile.primary_role, profile.role_code, profile.role_name].find(Boolean) || "Authorised account";
    $("sidebar-role").textContent = roleText;

    if (permissions.auditRead) {
        await loadActivity(epoch);
    } else {
        $("activity-panel").hidden = true;
    }
}

function showPage(page) {
    const isOverview = page === "overview";
    $("overview-page").hidden = !isOverview;
    $("security-page").hidden = isOverview;
    $("nav-overview").classList.toggle("active", isOverview);
    $("nav-security").classList.toggle("active", !isOverview);
}

async function logout() {
    showLogin();
    sessionEpoch++;
    await supabase.auth.signOut({ scope: "local" });
    notify("You have signed out.", "success");
}

function buildForgotTemplate() {
    const name = $("forgot-name").value.trim();
    const email = $("forgot-email").value.trim();
    const role = $("forgot-role").value.trim();
    const phone = $("forgot-phone").value.trim();
    const reason = $("forgot-reason").value.trim();

    const template = [
        "Subject: TNF Management Portal Password Assistance Request",
        "",
        "Dear Chairman,",
        "",
        "I am requesting password assistance for my Tyler Nicholas Foundation Management Portal account.",
        "",
        `Full Name: ${name || "[Enter full name]"}`,
        `Foundation Email Address: ${email || "[Enter email address]"}`,
        `Role / Position: ${role || "[Enter role / position]"}`,
        `Contact Number: ${phone || "[Enter contact number]"}`,
        `Issue: ${reason || "[Explain the issue]"}`,
        "",
        "I confirm that this request relates to my authorised TNF account.",
        "",
        "Kind regards,",
        name || "[Your full name]"
    ].join("\n");

    $("forgot-template").value = template;

    const subject = encodeURIComponent("TNF Management Portal Password Assistance Request");
    const body = encodeURIComponent(template);
    $("send-email-link").href = `mailto:${CONFIG.CHAIRMAN_EMAIL}?subject=${subject}&body=${body}`;
}

function openForgotModal() {
    $("forgot-email").value = $("email").value.trim();
    buildForgotTemplate();
    $("forgot-modal").hidden = false;
}

function closeForgotModal() {
    $("forgot-modal").hidden = true;
}

function attachEvents() {
    $("login-form").addEventListener("submit", (event) => {
        event.preventDefault();
        run(async () => {
            const email = $("email").value.trim();
            const password = $("password").value;
            const result = await supabase.auth.signInWithPassword({ email, password });
            $("password").value = "";
            if (result.error) throw new Error("Sign-in failed. Check your credentials and try again.");
            await routeSession();
        });
    });

    $("enroll-button").addEventListener("click", () => run(async () => {
        const factors = unwrap(await supabase.auth.mfa.listFactors());
        for (const factor of (factors?.all || [])) {
            if (factor.factor_type === "totp" && factor.status === "unverified") {
                await supabase.auth.mfa.unenroll({ factorId: factor.id });
            }
        }

        const data = unwrap(await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "TNF Authenticator" }));
        enrollmentId = data.id;
        $("setup-secret").textContent = data.totp.secret || "";
        if (typeof data.totp.qr_code === "string" && data.totp.qr_code.startsWith("data:image")) {
            $("mfa-qr").src = data.totp.qr_code;
            $("mfa-qr").hidden = false;
        }
        $("setup-details").hidden = false;
        $("enroll-button").hidden = true;
        notify("Scan the QR code and enter the current six-digit code.");
    }));

    $("enroll-form").addEventListener("submit", (event) => {
        event.preventDefault();
        run(async () => {
            const code = $("enroll-code").value.trim();
            if (!enrollmentId || !/^\d{6}$/.test(code)) throw new Error("Enter a valid six-digit code.");
            await supabase.auth.mfa.challengeAndVerify({ factorId: enrollmentId, code });
            clearEnrollment();
            await routeSession();
        });
    });

    $("mfa-form").addEventListener("submit", (event) => {
        event.preventDefault();
        run(async () => {
            const factorId = $("factor-select").value;
            const code = $("mfa-code").value.trim();
            if (!factorId || !/^\d{6}$/.test(code)) throw new Error("Enter a valid six-digit verification code.");
            await supabase.auth.mfa.challengeAndVerify({ factorId, code });
            $("mfa-code").value = "";
            await routeSession();
        });
    });

    $("change-password-form").addEventListener("submit", (event) => {
        event.preventDefault();
        run(async () => {
            const password = $("new-password").value;
            const confirm = $("confirm-password").value;
            if (password.length < 12) throw new Error("Use at least 12 characters.");
            if (password !== confirm) throw new Error("The passwords do not match.");
            await supabase.auth.updateUser({ password });
            $("new-password").value = "";
            $("confirm-password").value = "";
            notify("Your password has been updated.", "success");
        });
    });

    $("refresh-button").addEventListener("click", () => run(routeSession));
    $("nav-overview").addEventListener("click", () => showPage("overview"));
    $("nav-security").addEventListener("click", () => showPage("security"));
    $("quick-security").addEventListener("click", () => showPage("security"));
    $("logout-button").addEventListener("click", () => run(logout));
    $("auth-signout").addEventListener("click", () => run(logout));

    $("forgot-password-button").addEventListener("click", openForgotModal);
    $("close-forgot-modal").addEventListener("click", closeForgotModal);
    $("forgot-modal").addEventListener("click", (event) => {
        if (event.target?.dataset?.closeModal === "true") closeForgotModal();
    });
    ["forgot-name", "forgot-email", "forgot-role", "forgot-phone", "forgot-reason"].forEach(id => {
        $(id).addEventListener("input", buildForgotTemplate);
    });
    $("copy-template").addEventListener("click", async () => {
        buildForgotTemplate();
        await navigator.clipboard.writeText($("forgot-template").value);
        notify("Password assistance message copied.", "success");
    });
}

async function init() {
    initializeClient();
    attachEvents();
    updateClock();
    setInterval(updateClock, 1000);

    supabase.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT" || (event === "TOKEN_REFRESHED" && !session)) {
            showLogin();
        }
    });

    showLogin();
    await routeSession();
}

init().catch((error) => {
    console.error(error);
    showLogin();
    notify(error?.message || "Unable to initialize the Management Portal.", "error");
});
