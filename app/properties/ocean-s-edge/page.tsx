import PropertyDetailPage, { propertyMetadata } from "../../../components/PropertyDetailPage";
import { findPropertyPage } from "../../../lib/property-pages";

const property = findPropertyPage("ocean-s-edge")!;
export const metadata = propertyMetadata(property);
export default function Page() { return <PropertyDetailPage property={property} />; }
