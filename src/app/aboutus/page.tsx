import Image from "next/image";
import { legacyAsset } from "@/lib/utils";

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <h1 className="section-title">Our Story</h1>
      <p className="section-subtitle">From the Himalayas to the world — a movement of purity and purpose.</p>
      <div className="grid md:grid-cols-2 gap-10 mt-12 items-center">
        <Image src={legacyAsset("heritage-image.jpg")} alt="Heritage" width={800} height={600} className="rounded-2xl w-full h-auto" unoptimized />
        <div className="space-y-4 text-lightgray/90">
          <p>Rancorous is a wellness atelier rooted in Nepal&apos;s ancient herbal traditions. Every ritual we craft is born from centuries-old wisdom and finished with uncompromising luxury.</p>
          <p>We work directly with Himalayan harvesters and follow plastic-free, ethical sourcing standards from seed to shelf. Our products are trusted by boutique hotels, wellness coaches, and discerning individuals across the globe.</p>
          <p className="font-serif text-2xl text-gold pt-4">Sewa nai Dharma ho.</p>
        </div>
      </div>
    </div>
  );
}
