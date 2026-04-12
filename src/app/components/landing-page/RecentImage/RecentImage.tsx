import ImageSlider from './ImageSlider';
import SectionHeading from './SectionHeading';

export default function RecentImage() {
    return (
        <div id="quests" className="pt-16 pb-16 bg-zinc-100 dark:bg-gray-900">
            {/*Heading*/}
            <SectionHeading heading="Explor Our Recent Quests" />
            {/*Slider*/}
            <div className="w-[90%] md:w-[80%] mx-auto mt-16">
                <ImageSlider />
            </div>
        </div>
    );
}
