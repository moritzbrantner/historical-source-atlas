import Page, { generateStaticParams, metadata } from "../../en/[[...path]]/page";

// Next.js reads this one from the file itself and refuses a re-export.
export const dynamicParams = false;
export { generateStaticParams, metadata };
export default Page;
