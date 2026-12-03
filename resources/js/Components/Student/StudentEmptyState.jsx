/**
 * Reusable premium empty state for the Student Portal.
 * Uses the Gold + Midnight Navy design system.
 */
export default function StudentEmptyState({ icon: Icon, title, description, action }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-stone-300/90 bg-white px-6 py-12 text-center shadow-[0_1px_3px_rgba(31,41,55,0.02)] animate-erp-fade-up">
            {Icon && (
                <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D4AF37]/30 bg-amber-50/80 text-[#D4AF37]">
                    <Icon className="h-6 w-6" />
                </div>
            )}
            <p className="text-sm font-bold text-[#1F2937]">{title}</p>
            {description && (
                <p className="mt-1 max-w-sm text-xs text-[#6B7280] leading-relaxed">
                    {description}
                </p>
            )}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
