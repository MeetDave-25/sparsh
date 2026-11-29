import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';

/**
 * Renames or reorders a node. The slug is never editable here — existing
 * products store a category's slug as a plain string, and a subcategory's or
 * product type's id as a foreign key, so changing display name/mascot/order
 * is always safe but the slug has to stay fixed once a node exists.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const id = (await params).id;
    const body = await request.json();
    const data: Record<string, unknown> = {};
    if (typeof body.name === 'string' && body.name.trim()) data.name = body.name.trim();
    if (typeof body.emoji === 'string') data.emoji = body.emoji;
    if (typeof body.mascotId === 'string') data.mascotId = body.mascotId;
    if (typeof body.order === 'number') data.order = body.order;

    const kind = body.kind;
    if (kind === 'category') {
      const updated = await prisma.category.update({ where: { id }, data });
      return NextResponse.json(updated);
    }
    if (kind === 'subcategory') {
      const updated = await prisma.subcategory.update({ where: { id }, data });
      return NextResponse.json(updated);
    }
    if (kind === 'productType') {
      const updated = await prisma.productType.update({ where: { id }, data });
      return NextResponse.json(updated);
    }
    return NextResponse.json({ error: 'Unknown kind' }, { status: 400 });
  } catch (error) {
    console.error('Failed to update taxonomy node', error);
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const id = (await params).id;
    const { searchParams } = new URL(request.url);
    const kind = searchParams.get('kind');

    if (kind === 'category') {
      const category = await prisma.category.findUnique({ where: { id } });
      if (!category) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      const inUse = await prisma.product.count({ where: { category: category.slug } });
      if (inUse > 0) {
        return NextResponse.json(
          { error: `${inUse} product${inUse === 1 ? '' : 's'} still use this category — move them first` },
          { status: 409 }
        );
      }
      // Cascades to its subcategories and their product types.
      await prisma.category.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }
    if (kind === 'subcategory') {
      // Products pointing at this subcategory fall back to no subcategory (schema: onDelete SetNull).
      await prisma.subcategory.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }
    if (kind === 'productType') {
      await prisma.productType.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ error: 'Unknown kind' }, { status: 400 });
  } catch (error) {
    console.error('Failed to delete taxonomy node', error);
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
