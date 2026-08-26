frappe.pages["bitex-crm"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({
		parent: wrapper,
		title: __("BITEX CRM"),
		single_column: true,
	});

	$(wrapper).addClass("bitex-crm-desk-page");
	wrapper.bitex_crm = new BITEXCRMDeskPage(page, wrapper);
};

frappe.pages["bitex-crm"].on_page_show = function (wrapper) {
	wrapper.bitex_crm?.show();
};

class BITEXCRMDeskPage {
	constructor(page, wrapper) {
		this.page = page;
		this.wrapper = wrapper;
		this.frame_ready = false;
		this.pending_panel = null;
		this.pending_parent_navigation = null;
		this.current_crm_path = null;

		this.$shell = $('<div class="bitex-crm-frame-shell">').appendTo(this.page.body);
		this.$loading = $(
			'<div class="bitex-crm-frame-loading" role="status"><span class="spinner-border spinner-border-sm"></span><span></span></div>'
		)
			.find("span:last")
			.text(__("Loading BITEX CRM…"))
			.end()
			.appendTo(this.$shell);
		this.$frame = $(
			'<iframe class="bitex-crm-frame" name="bitex-crm-embedded" title="BITEX CRM" allow="clipboard-read; clipboard-write"></iframe>'
		).appendTo(this.$shell);
		this.frame = this.$frame.get(0);

		this.$frame.on("load", () => {
			this.$shell.addClass("is-loaded");
		});

		this.on_message = this.handle_message.bind(this);
		this.on_desk_link_click = this.handle_desk_link_click.bind(this);
		this.on_popstate = this.handle_popstate.bind(this);
		window.addEventListener("message", this.on_message);
		document.addEventListener("click", this.on_desk_link_click, true);
		window.addEventListener("popstate", this.on_popstate);
	}

	show() {
		this.page.set_title(__("BITEX CRM"));
		this.sync_from_desk();
	}

	decode_option(value) {
		if (typeof value !== "string") return value;
		try {
			return JSON.parse(value);
		} catch {
			return value;
		}
	}

	get_route_option(key) {
		const url_value = new URL(window.location.href).searchParams.get(key);
		if (url_value !== null) {
			return this.decode_option(url_value);
		}

		const route_value = frappe.route_options?.[key];
		if (route_value !== undefined && route_value !== null) {
			return this.decode_option(route_value);
		}

		return null;
	}

	normalize_crm_path(value) {
		if (typeof value !== "string" || !value.trim()) return "/dashboard";

		const allowed_roots = new Set([
			"dashboard",
			"leads",
			"deals",
			"contacts",
			"organizations",
			"notes",
			"tasks",
			"call-logs",
			"notifications",
			"data-import",
			"welcome",
		]);

		let url;
		try {
			const input = value.trim();
			const candidate = input.startsWith("/crm")
				? input
				: `/crm${input.startsWith("/") ? input : `/${input}`}`;
			url = new URL(candidate, window.location.origin);
		} catch {
			return "/dashboard";
		}

		if (
			url.origin !== window.location.origin ||
			(url.pathname !== "/crm" && !url.pathname.startsWith("/crm/"))
		) {
			return "/dashboard";
		}

		const relative_path = url.pathname.slice(4) || "/";
		const root = relative_path.split("/").filter(Boolean)[0] || "dashboard";
		if (!allowed_roots.has(root)) return "/dashboard";

		url.searchParams.delete("embedded");
		return `${relative_path}${url.search}${url.hash}`;
	}

	get_frame_url(path) {
		const normalized_path = this.normalize_crm_path(path);
		const url = new URL(`/crm${normalized_path}`, window.location.origin);
		url.searchParams.set("embedded", "1");
		return `${url.pathname}${url.search}${url.hash}`;
	}

	sync_from_desk() {
		const path_option = this.get_route_option("crm_path");
		const path = path_option
			? this.normalize_crm_path(path_option)
			: this.current_crm_path || "/dashboard";
		const panel = this.get_route_option("crm_panel");
		const settings_page = this.get_route_option("settings_page");

		this.current_crm_path = path;
		this.pending_panel = panel
			? {
				panel,
				settingsPage: settings_page || null,
			}
			: null;

		if (!this.frame.getAttribute("src")) {
			this.frame.setAttribute("src", this.get_frame_url(path));
			return;
		}

		if (this.frame_ready) {
			this.navigate_crm(path);
			this.open_pending_panel();
		}
	}

	navigate_crm(path) {
		this.pending_parent_navigation = this.normalize_crm_path(path);
		this.post_to_crm("navigate", { path: this.pending_parent_navigation });
	}

	handle_desk_link_click(event) {
		if (
			event.defaultPrevented ||
			event.button > 0 ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey
		) {
			return;
		}

		const link = event.target.closest?.('a[href*="/desk/bitex-crm"]');
		if (!link) return;

		let url;
		try {
			url = new URL(link.href, window.location.origin);
		} catch {
			return;
		}

		if (
			url.origin !== window.location.origin ||
			url.pathname !== "/desk/bitex-crm" ||
			(!url.searchParams.has("crm_path") && !url.searchParams.has("crm_panel"))
		) {
			return;
		}

		event.preventDefault();
		event.stopImmediatePropagation();
		this.write_desk_url(url.searchParams, true);
		this.sync_from_desk();
	}

	handle_popstate() {
		if (frappe.get_route()?.[0] === "bitex-crm") {
			this.sync_from_desk();
		}
	}

	write_desk_url(options, push = false) {
		const url = new URL(window.location.href);
		url.pathname = "/desk/bitex-crm";
		url.search = "";

		for (const key of ["crm_path", "crm_panel", "settings_page", "sidebar"]) {
			const value = options instanceof URLSearchParams ? options.get(key) : options?.[key];
			if (value) url.searchParams.set(key, value);
		}

		window.history[push ? "pushState" : "replaceState"](
			{ bitexCRM: true },
			"",
			`${url.pathname}${url.search}${url.hash}`
		);
		frappe.route_options = null;
	}

	post_to_crm(type, payload = {}) {
		this.frame.contentWindow?.postMessage(
			{
				source: "bitex-erp",
				type,
				...payload,
			},
			window.location.origin
		);
	}

	open_pending_panel() {
		if (!this.pending_panel || !this.frame_ready) return;
		this.post_to_crm("open-panel", this.pending_panel);
		this.pending_panel = null;
	}

	handle_message(event) {
		if (
			event.origin !== window.location.origin ||
			event.source !== this.frame.contentWindow ||
			event.data?.source !== "bitex-crm"
		) {
			return;
		}

		if (event.data.type === "ready") {
			this.frame_ready = true;
			this.navigate_crm(this.current_crm_path || "/dashboard");
			this.open_pending_panel();
			return;
		}

		if (event.data.type === "route-changed") {
			const replace = this.pending_parent_navigation !== null;
			this.update_desk_route(event.data.path, replace);
			this.pending_parent_navigation = null;
			return;
		}

		if (event.data.type === "navigation-complete") {
			this.update_desk_route(event.data.path, true);
			this.pending_parent_navigation = null;
		}
	}

	update_desk_route(path, replace = false) {
		const normalized_path = this.normalize_crm_path(path);
		const current_path = this.normalize_crm_path(this.get_route_option("crm_path"));
		if (normalized_path === current_path || frappe.get_route()?.[0] !== "bitex-crm") {
			return;
		}

		this.current_crm_path = normalized_path;
		this.write_desk_url({
			crm_path: normalized_path,
			sidebar: "BITEX CRM",
		}, !replace);
	}
}
