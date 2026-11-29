import ProductForm from '@/components/admin/ProductForm';
import { getCategoryTree } from '@/lib/taxonomy';

export default async function NewProductPage() {
  const tree = await getCategoryTree();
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
        Add New Product
      </h1>
      <ProductForm categories={categories} />
    </div>
  );
}
