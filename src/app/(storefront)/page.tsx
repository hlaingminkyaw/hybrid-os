import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatMMK } from "@/lib/format";

// Temporary T-1.1 landing page — verifies Tailwind, Shadcn UI, Burmese font and MMK formatting.
// Will be replaced by the real marketplace home in T-2.4.
const sampleProducts = [
  { id: 1, title: "ကုတ်အင်္ကျီ အမဲ (Free Size)", shop: "Mya Fashion", price: 25000 },
  { id: 2, title: "သနပ်ခါး ဗူး", shop: "Shwe Beauty", price: 3500 },
  { id: 3, title: "Bluetooth Earbuds", shop: "Yangon Gadget", price: 48000 },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
      <section className="mb-10 space-y-3 text-center">
        <Badge variant="secondary">MVP · T-1.1</Badge>
        <h1 className="font-heading text-3xl font-bold sm:text-4xl">
          မြန်မာ Online Shop များအတွက် Marketplace
        </h1>
        <p className="text-muted-foreground">
          Hybrid multi-vendor marketplace for Myanmar small &amp; medium online shops.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sampleProducts.map((p) => (
          <Card key={p.id}>
            <CardHeader>
              <CardTitle>{p.title}</CardTitle>
              <CardDescription>{p.shop}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">{formatMMK(p.price)}</p>
            </CardContent>
            <CardFooter>
              <Button className="w-full">မှာယူမည်</Button>
            </CardFooter>
          </Card>
        ))}
      </section>
    </main>
  );
}
