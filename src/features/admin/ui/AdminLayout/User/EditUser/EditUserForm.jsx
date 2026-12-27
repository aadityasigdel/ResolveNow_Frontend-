import Button from "../../../../../../shared/ui/Button";
import EditUserField from "./EditUserField";

export default function EditUserForm({ role, form, onChange, onSubmit, saving, error, onCancel }) {
    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <div className="panel overflow-hidden">
                <div className="bg-control border-b border-border px-6 py-5">
                    <p className="eyebrow">PROFILE INFORMATION</p>
                    <h2 className="mt-2 text-xl font-semibold text-primary">Account details</h2>
                    <p className="mt-1 text-sm text-secondary">Keep the information accurate for notifications and administration.</p>
                </div>
                <div className="p-5">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <EditUserField label="Full Name" name="name" value={form.name} onChange={onChange} placeholder="Enter the user's full name" />

                    <EditUserField
                        label="Contact Number"
                        name="contact_number"
                        value={form.contact_number}
                        onChange={onChange}
                        placeholder="e.g. +977 98XXXXXXXX"
                    />

                    <EditUserField
                        label="Address"
                        name="address"
                        value={form.address}
                        onChange={onChange}
                        placeholder="Office address or service area"
                        className="md:col-span-2"
                    />

                    {role === "user" && (
                        <EditUserField
                            label="Bio"
                            name="bio"
                            value={form.bio}
                            onChange={onChange}
                            textarea
                            className="md:col-span-2"
                            rows={3}
                        />
                    )}

                    {role === "organization" && (
                        <>
                            <div className="md:col-span-2 rounded-xl border border-border bg-control p-4 -mb-1">
                                <p className="text-sm font-semibold text-primary">Organization information</p>
                                <p className="text-xs text-secondary mt-1">This information helps citizens identify the organization responsible for their reports.</p>
                            </div>
                            <EditUserField
                                label="Organization Type"
                                name="org_type"
                                value={form.org_type}
                                onChange={onChange}
                                placeholder="e.g. Municipality, Utility provider"
                            />

                            <EditUserField
                                label="Organization Description"
                                name="org_description"
                                value={form.org_description}
                                onChange={onChange}
                                placeholder="Describe the organization, responsibilities, and service area"
                                textarea
                                className="md:col-span-2"
                                rows={3}
                            />
                        </>
                    )}
                </div>

                {error && (
                    <div className="alert-danger mt-4 p-3 text-sm" role="alert">
                        {error}
                    </div>
                )}

                <div className="mt-4 rounded-xl border border-border bg-control p-3">
                    <p className="text-sm font-medium text-primary">Save changes</p>
                    <p className="text-xs text-secondary mt-1">These updates will be visible immediately across the admin system.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 pt-6 mt-4 border-t border-border">
                    <Button type="submit" isLoading={saving}>
                        {saving ? "Saving..." : "Update User"}
                    </Button>
                    <Button variant="secondary" onClick={onCancel}>
                        Cancel
                    </Button>
                </div>
                </div>
            </div>
        </form>
    );
}
