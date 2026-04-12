import { Check } from 'lucide-react';
import PriceCard from './PriceCard';

export default function Price() {
    return (
        <div className="pt-16 pb-16 bg-zinc-100 dark:bg-transparent">
            <div className="w-[80%] mx-auto grid grid-cols-1 xl:grid-cols-2 gap-10 items-center">
                {/*Content*/}
                <div>
                    <h1 className="uppercase mb-6 font-bold">
                        Flexible & affortable
                    </h1>
                    <h1 className="text-3xl md:text-4xl lg:text-6xl mb-6 font-bold">
                        Our Prcing Plans
                    </h1>
                    <p className="font-medium opacity-70">
                        We offer competitive and transparent pricing, tailored
                        to the needs and scale of each project. Thanks to our
                        flexible approach, you benefit from complete and
                        high-performing AI applications at the best value for
                        money. Our goal: to make innovation accessible to all
                        businesses.
                    </p>
                    <div className="mt-8">
                        <div className="flex items-center space-x-3 mb-3">
                            <Check className="w-6 h-6 text-green-500" />
                            <p className="text-lg font-semibold opacity-60">
                                Hight Quality Services
                            </p>
                        </div>
                        <div className="flex items-center space-x-3 mb-3">
                            <Check className="w-6 h-6 text-green-500" />
                            <p className="text-lg font-semibold opacity-60">
                                24/7 Customer support
                            </p>
                        </div>
                        <div className="flex items-center space-x-3 mb-3">
                            <Check className="w-6 h-6 text-green-500" />
                            <p className="text-lg font-semibold opacity-60">
                                Affordable Rates
                            </p>
                        </div>
                    </div>
                </div>

                {/*Price card content*/}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div
                        data-aos="fade-right"
                        data-aos-anchor-placement="top-center"
                    >
                        <PriceCard price="4" user="1" type="Silver Pack" />
                    </div>
                    <div
                        data-aos="fade-right"
                        data-aos-anchor-placement="top-center"
                        data-aos-delay="100"
                    >
                        <PriceCard price="8" user="3" type="Golden Pack" />
                    </div>
                </div>
            </div>
        </div>
    );
}
