import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { getCategoryTree, slugify } from '@/lib/taxonomy';

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const tree = await getCategoryTree();
    return NextResponse.json(tree);
  } catch (error) {
    console.error('Failed to load taxonomy', error);
    return NextResponse.json({ error: 'Failed to load taxonomy' }, { status: 500 });
  }
}

/**
 * Creates one node at any level. Body: { kind, name, parentId?, mascotId? }
 * - kind "category": parentId is unused, mascotId required.
 * - kind "subcategory": parentId is the Category id.
 * - kind "productType": parentId is the Subcategory id.
 */
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const body = await request.json();
    const name = String(body.name ?? '').trim();
    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    const slug = slugify(name);
    if (!slug) return NextResponse.json({ error: 'That name has no usable characters' }, { status: 400 });

    if (body.kind === 'category') {
      const mascotId = String(body.mascotId ?? '').trim();
      if (!mascotId) return NextResponse.json({ error: 'Pick which maker this category belongs to' }, { status: 400 });
      const existing = await prisma.category.findUnique({ where: { slug } });
      if (existing) return NextResponse.json({ error: 'A category with this name already exists' }, { status: 409 });
      const order = await prisma.category.count();
      const created = await prisma.category.create({
        data: { slug, name, emoji: body.emoji || '✨', mascotId, order },
      });
      return NextResponse.json(created, { status: 201 });
    }

    if (body.kind === 'subcategory') {
      const categoryId = String(body.parentId ?? '');
      const category = await prisma.category.findUnique({ where: { id: categoryId } });
      if (!category) return NextResponse.json({ error: 'Category not found' }, { status: 404 });
      const existing = await prisma.subcategory.findUnique({ where: { categoryId_slug: { categoryId, slug } } });
      if (existing) return NextResponse.json({ error: 'This category already has a subcategory with that name' }, { status: 409 });
      const order = await prisma.subcategory.count({ where: { categoryId } });
      const created = await prisma.subcategory.create({ data: { slug, name, categoryId, order } });
      return NextResponse.json(created, { status: 201 });
    }

    if (body.kind === 'productType') {
      const subcategoryId = String(body.parentId ?? '');
      const subcategory = await prisma.subcategory.findUnique({ where: { id: subcategoryId } });
      if (!subcategory) return NextResponse.json({ error: 'Subcategory not found' }, { status: 404 });
      const existing = await prisma.productType.findUnique({ where: { subcategoryId_slug: { subcategoryId, slug } } });
      if (existing) return NextResponse.json({ error: 'This subcategory already has a product type with that name' }, { status: 409 });
      const order = await prisma.productType.count({ where: { subcategoryId } });
      const created = await prisma.productType.create({ data: { slug, name, subcategoryId, order } });
      return NextResponse.json(created, { status: 201 });
    }

    return NextResponse.json({ error: 'Unknown kind' }, { status: 400 });
  } catch (error) {
    console.error('Failed to create taxonomy node', error);
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}
