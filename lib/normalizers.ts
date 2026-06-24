export function mapStatusFromDb(dbStatus: string | null | undefined) {
  if (!dbStatus) return dbStatus;
  const s = dbStatus.toString();
  switch (s) {
    case 'Draft':
      return 'DRAFT';
    case 'Pending':
      return 'PENDING_REVIEW';
    case 'Published':
      return 'PUBLISHED';
    case 'Approved':
      return 'PUBLISHED';
    case 'Rejected':
      return 'ARCHIVED';
    default:
      return s.toUpperCase();
  }
}

export function normalizeNewsFromDb(item: any) {
  if (!item) return item;
  return {
    // keep the app's expected Marathi-named fields but source from DB columns if present
    id: item.id,
    title_mr: item.title || item.title_mr || '',
    title_en: item.title_en || null,
    excerpt_mr: item.short_description || item.excerpt_mr || '',
    excerpt_en: item.excerpt_en || null,
    content_mr: item.full_content || item.content_mr || '',
    content_en: item.content_en || null,
    category_id: item.category || item.category_id || '',
    taluka_id: item.taluka || item.taluka_id || '',
    featured_image_url: item.featured_image || item.featured_image_url || '',
    is_breaking: item.is_breaking ?? false,
    slug: item.slug,
    status: mapStatusFromDb(item.status),
    published_at: item.published_at || item.publishedAt || null,
    created_at: item.created_at || item.createdAt || null,
    updated_at: item.updated_at || item.updatedAt || null,
    author_id: item.author_id || item.authorId || null,
  };
}

export function mapNewsToDbPayload(formData: any) {
  return {
    title: formData.title_mr,
    title_en: formData.title_en,
    short_description: formData.excerpt_mr,
    excerpt_en: formData.excerpt_en,
    full_content: formData.content_mr,
    content_en: formData.content_en,
    category: formData.category_id,
    taluka: formData.taluka_id,
    featured_image: formData.featured_image_url,
    is_breaking: formData.is_breaking ?? false,
  };
}
