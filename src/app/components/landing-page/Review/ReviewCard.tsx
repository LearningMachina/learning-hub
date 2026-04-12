import { QuoteIcon } from 'lucide-react';
import Image from 'next/image';

type Props = { image: string; name: string; role: string; comment: string };

export default function ReviewCard({ image, name, role, comment }: Props) {
    return (
        <div className="flex items-center justify-center flex-col">
            <QuoteIcon className="w-10 h-10 text-yellow-300" />
            <p className="text-center mt-4 text-base md:text-lg lg:text-xl font-semibold opacity-80">
                {comment}
            </p>
            <div className="mt-8">
                <h1 className="text-base md:text-2xl font-bold text-center">
                    {name}
                </h1>
                <p className="text-sm md:text-lg font-bold text-center">
                    {role}
                </p>
                <Image
                    src={image}
                    alt={name}
                    width={80}
                    height={80}
                    className="mt-6 rounded-full mx-auto"
                />
            </div>
        </div>
    );
}
