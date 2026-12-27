import { Network } from "./network";
import "./partners.css";
export const dynamic = "force-dynamic";
const title = "Partner With Us | VALTHOR GLOBAL";
const description =
  "Partner with VALTHOR GLOBAL to exchange services, refer clients or deliver projects together in technology, marketing, training and consulting.";
const url = "https://www.valthorglobal.com/partners";
const images = ["https://www.valthorglobal.com/logo.png"];
export const metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "website", images },
  twitter: { card: "summary_large_image", title, description, images },
};
export default function PartnersPage() {
  return <Network canSubmit={Boolean(process.env.DATABASE_URL)} />;
}
