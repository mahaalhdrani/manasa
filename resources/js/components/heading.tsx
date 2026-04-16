interface HeadingProps {
    title: string;
    description?: string;
}

export default function Heading({ title, description }: HeadingProps) {
    return (
        <div className="space-y-1.5 pb-6">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            {description ? (
                <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
        </div>
    );
}
