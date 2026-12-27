const Card = ({ icon, title, text }) => {
    const Icon = icon;
    return (
        <div className="bg-surface p-7 rounded-2xl border border-line hover:border-ink/30 transition-all duration-150 hover:-translate-y-0.5">
            <div className="flex flex-col items-start text-left">
                <div className="p-3.5 rounded-xl bg-rust-soft mb-5">
                    <Icon className="text-2xl text-rust" />
                </div>
                <h3 className="font-display font-semibold text-xl tracking-[-0.02em] mb-2.5 text-ink">
                    {title}
                </h3>
                <p className="font-ui text-ink-soft text-sm leading-relaxed">
                    {text}
                </p>
            </div>
        </div>
    );
};

export default Card;
