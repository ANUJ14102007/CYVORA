import Link from 'next/link'

export default function CommunitySection() {
    return (
        <section className="py-16 md:py-32">
            <div className="mx-auto max-w-5xl px-6">
                <div className="text-center">
                    <h2 className="text-3xl font-semibold">
                        Built by the Community <br /> for the Community
                    </h2>
                    <p className="mt-6">Harum quae dolore orrupti aut temporibus ariatur.</p>
                </div>
                <div className="mx-auto mt-12 flex max-w-lg flex-wrap justify-center gap-3">
                    <Link href="/play/scene7.svg" target="_blank" title="Méschac Irung" className="size-16 rounded-full border *:size-full *:rounded-full *:object-cover">
                        <img alt="John Doe" src="/play/scene5.svg" loading="lazy" width={120} height={120} />
                    </Link>
                    <Link href="/play/scene7.svg" target="_blank" title="Méschac Irung" className="size-16 rounded-full border *:size-full *:rounded-full *:object-cover">
                        <img alt="John Doe" src="/play/scene6.svg" loading="lazy" width={120} height={120} />
                    </Link>
                    <Link href="/play/scene7.svg" target="_blank" title="Méschac Irung" className="size-16 rounded-full border *:size-full *:rounded-full *:object-cover">
                        <img alt="John Doe" src="/play/scene7.svg" loading="lazy" width={120} height={120} />
                    </Link>
                    <Link href="/play/scene7.svg" target="_blank" title="Méschac Irung" className="size-16 rounded-full border *:size-full *:rounded-full *:object-cover">
                        <img alt="John Doe" src="/play/scene0.svg" loading="lazy" width={120} height={120} />
                    </Link>
                    <Link href="/play/scene7.svg" target="_blank" title="Méschac Irung" className="size-16 rounded-full border *:size-full *:rounded-full *:object-cover">
                        <img alt="John Doe" src="/play/scene1.svg" loading="lazy" width={120} height={120} />
                    </Link>
                    <Link href="/play/scene7.svg" target="_blank" title="Méschac Irung" className="size-16 rounded-full border *:size-full *:rounded-full *:object-cover">
                        <img alt="John Doe" src="/play/scene2.svg" loading="lazy" width={120} height={120} />
                    </Link>
                    <Link href="/play/scene7.svg" target="_blank" title="Méschac Irung" className="size-16 rounded-full border *:size-full *:rounded-full *:object-cover">
                        <img alt="John Doe" src="/play/scene3.svg" loading="lazy" width={120} height={120} />
                    </Link>
                    <Link href="/play/scene7.svg" target="_blank" title="Méschac Irung" className="size-16 rounded-full border *:size-full *:rounded-full *:object-cover">
                        <img alt="John Doe" src="/play/scene5.svg" loading="lazy" width={120} height={120} />
                    </Link>
                    <Link href="/play/scene7.svg" target="_blank" title="Méschac Irung" className="size-16 rounded-full border *:size-full *:rounded-full *:object-cover">
                        <img alt="John Doe" src="/play/scene4.svg" loading="lazy" width={120} height={120} />
                    </Link>
                    <Link href="/play/scene7.svg" target="_blank" title="Méschac Irung" className="size-16 rounded-full border *:size-full *:rounded-full *:object-cover">
                        <img alt="John Doe" src="/play/scene5.svg" loading="lazy" width={120} height={120} />
                    </Link>
                    <Link href="/play/scene7.svg" target="_blank" title="Méschac Irung" className="size-16 rounded-full border *:size-full *:rounded-full *:object-cover">
                        <img alt="John Doe" src="/play/scene5.svg" loading="lazy" width={120} height={120} />
                    </Link>
                </div>
            </div>
        </section>
    )
}
