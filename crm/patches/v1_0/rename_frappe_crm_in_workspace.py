import frappe


def execute():
	frappe.db.sql(
		"UPDATE `tabWorkspace` SET content = REPLACE(content, 'Frappe CRM', 'CRM') WHERE content LIKE '%Frappe CRM%'"
	)
	frappe.db.sql(
		"UPDATE `tabWorkspace` SET title = REPLACE(title, 'Frappe CRM', 'CRM') WHERE title LIKE '%Frappe CRM%'"
	)
