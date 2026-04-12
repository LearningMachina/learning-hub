import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/app/components/ui/accordion";

export default function FaqCard() {
  return (
    <Accordion
      type="single"
      collapsible="true"
      className="w-full"
      defaultValue="item-1"
    >
      <AccordionItem value="item-1">
        <AccordionTrigger className="text-xl lg:text-2xl">
          Is it accessible?
        </AccordionTrigger>
        <AccordionContent className="flex flex-col gap-4 text-balance text-base md:text-lg">
          <p>Yes. It adheres to the WAI-ARIA design pattern</p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger className="text-xl lg:text-2xl">
          Is it styled?
        </AccordionTrigger>
        <AccordionContent className="flex flex-col gap-4 text-balance text-base md:text-lg">
          <p>
            Yes. It comes with default styles that matches the other components'
            aesthetic.
          </p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger className="text-xl lg:text-2xl">
          Is it animated?
        </AccordionTrigger>
        <AccordionContent className="flex flex-col gap-4 text-balance text-base md:text-lg">
          <p>
            Yes. It's animated by default, but you can disable it if you prefer.
          </p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
