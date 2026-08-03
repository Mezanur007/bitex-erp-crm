import frappe


def execute():
	values = {
		"app": "crm",
		"icon_type": "App",
		"label": "CRM",
		"link_type": "External",
		"link": "/crm",
		"logo_url": "/assets/crm/images/logo.svg",
		"hidden": 0,
	}

	# Older sites may already have a hidden ERP-side CRM icon. Fresh sites won't.
	# Make both paths converge on the same visible CRM app icon.
	if frappe.db.exists("Desktop Icon", "CRM"):
		frappe.db.set_value("Desktop Icon", "CRM", values, update_modified=False)
		return

	frappe.get_doc(
		{
			"doctype": "Desktop Icon",
			"name": "CRM",
			**values,
		}
	).insert(ignore_permissions=True)
