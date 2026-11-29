import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import ProductForm from '@/components/admin/ProductForm';
import { getCategoryTree } from '@/lib/taxonomy';

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = (await params).id;
  const [product, tree] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    getCategoryTree(),
  ]);

  if (!product) {
    notFound();
  }

  // Convert dates and variants to JSON serializable objects if necessary
  const serializedProduct = {
    ...product,
    variants: product.variants ? JSON.parse(JSON.stringify(product.variants)) : null,
  };

  const categories = tree.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    emoji: c.emoji,
    mascotId: c.mascotId,
    subcategories: c.subcategories.map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      productTypes: s.productTypes.map((t) => ({ id: t.id, slug: t.slug, name: t.name })),
    })),
  }));

  return (
    <div>
      <h1 style={{ marginBottom: 'var(--space-xl)', fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>
        Edit Product: {product.name}
      </h1>
      <ProductForm initialData={serializedProduct} productId={product.id} categories={categories} />
    </div>
  );
}
