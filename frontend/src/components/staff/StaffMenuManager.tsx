import { useState, type FormEvent } from 'react';
import { FOOD_CATEGORIES } from '@/constants';
import {
  createShopItem,
  updateShopItem,
  deleteShopItem,
  uploadProductImage,
} from '@/services/staff.service';
import FoodImage from '@/components/common/FoodImage';
import type { Item } from '@/types';

interface StaffMenuManagerProps {
  shopId: string;
  items: Item[];
  onRefresh: () => Promise<void> | void;
  onToggleAvailability: (itemId: string, isAvailable: boolean) => Promise<void> | void;
}

export default function StaffMenuManager({
  shopId,
  items,
  onRefresh,
  onToggleAvailability,
}: StaffMenuManagerProps) {
  const [editing, setEditing] = useState<Item | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('Tiffins');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('20');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const resetForm = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setCategory('Tiffins');
    setPrice('');
    setStock('20');
    setImageUrl('');
    setShowForm(false);
  };

  const openEdit = (item: Item) => {
    setEditing(item);
    setName(item.name);
    setDescription(item.description ?? '');
    setCategory(item.category);
    setPrice(String(item.price));
    setStock(String(item.available_quantity));
    setImageUrl(item.image_url ?? '');
    setShowForm(true);
    setFeedback(null);
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const publicUrl = await uploadProductImage(file, shopId);
      setImageUrl(publicUrl);
      setFeedback({ type: 'ok', msg: 'Image uploaded successfully.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Image upload failed (paste an image URL instead).',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price || Number(price) <= 0) {
      setFeedback({ type: 'err', msg: 'Please enter a valid item name and price.' });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      if (editing) {
        await updateShopItem(editing.id, {
          name,
          description,
          category,
          price: Number(price),
          available_quantity: Number(stock) || 0,
          image_url: imageUrl || null,
        });
        setFeedback({ type: 'ok', msg: `Updated "${name.trim()}".` });
      } else {
        await createShopItem({
          canteen_id: shopId,
          name,
          description,
          category,
          price: Number(price),
          available_quantity: Number(stock) || 0,
          image_url: imageUrl || null,
          is_available: true,
        });
        setFeedback({ type: 'ok', msg: `Added "${name.trim()}" to menu.` });
      }
      await onRefresh();
      resetForm();
    } catch (err) {
      setFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Could not save menu item.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Item) => {
    if (!window.confirm(`Delete "${item.name}" from the menu?`)) return;
    setFeedback(null);
    try {
      await deleteShopItem(item.id);
      setFeedback({ type: 'ok', msg: `Deleted "${item.name}".` });
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Failed to delete item.',
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
        <div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#F8FAFC', margin: 0 }}>
            Menu Management
          </h3>
          <p style={{ fontSize: '0.84rem', color: '#94A3B8', margin: '0.2rem 0 0' }}>
            {items.length} products · changes reflect immediately in Today&apos;s Menu
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (showForm) resetForm();
            else setShowForm(true);
          }}
          style={{
            padding: '0.6rem 1.1rem',
            borderRadius: 10,
            border: 'none',
            background: showForm ? 'rgba(255,255,255,0.1)' : '#10D98A',
            color: showForm ? '#F8FAFC' : '#04120C',
            fontWeight: 700,
            fontSize: '0.86rem',
            cursor: 'pointer',
          }}
        >
          {showForm ? 'Close Form' : '+ Add Product'}
        </button>
      </div>

      {feedback && (
        <div
          style={{
            padding: '0.75rem 1rem',
            borderRadius: 12,
            fontSize: '0.86rem',
            background: feedback.type === 'ok' ? 'rgba(16,217,138,0.12)' : 'rgba(239,68,68,0.12)',
            border: feedback.type === 'ok' ? '1px solid rgba(16,217,138,0.3)' : '1px solid rgba(239,68,68,0.3)',
            color: feedback.type === 'ok' ? '#10D98A' : '#FCA5A5',
          }}
        >
          {feedback.msg}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          style={{
            padding: '1.25rem',
            borderRadius: 16,
            background: 'rgba(255,255,255,0.035)',
            border: '1px solid rgba(255,255,255,0.1)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.85rem',
          }}
        >
          <input
            required
            placeholder="Item name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={inputStyle}
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
            {FOOD_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id} style={{ background: '#0E1019' }}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            required
            type="number"
            min={1}
            step="0.5"
            placeholder="Price (₹) *"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            style={inputStyle}
          />
          <input
            required
            type="number"
            min={0}
            placeholder="Stock quantity *"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            style={inputStyle}
          />
          <input
            placeholder="Image URL (optional)"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            style={{ ...inputStyle, gridColumn: '1 / -1' }}
          />
          <div style={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
            <label style={{ fontSize: '0.8rem', color: '#94A3B8', cursor: 'pointer' }}>
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handleFileUpload(e.target.files?.[0])}
              />
              <span
                style={{
                  display: 'inline-block',
                  padding: '0.45rem 0.9rem',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.16)',
                  background: 'rgba(255,255,255,0.05)',
                  color: '#E2E8F0',
                  fontWeight: 600,
                }}
              >
                {uploading ? 'Uploading…' : 'Upload Image'}
              </span>
            </label>
            <input
              placeholder="Short description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ ...inputStyle, flex: 1, minWidth: 200 }}
            />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.65rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={resetForm} style={secondaryBtnStyle}>
              Cancel
            </button>
            <button type="submit" disabled={saving || uploading} style={primaryBtnStyle}>
              {saving ? 'Saving…' : editing ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '0.85rem' }}>
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              display: 'flex',
              gap: '0.75rem',
              padding: '0.75rem',
              borderRadius: 14,
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              alignItems: 'center',
            }}
          >
            <div style={{ width: 64, flexShrink: 0, borderRadius: 10, overflow: 'hidden' }}>
              <FoodImage src={item.image_url} alt={item.name} category={item.category} aspectRatio="1 / 1" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem', color: '#F8FAFC', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.name}
              </p>
              <p style={{ margin: '0.15rem 0 0.45rem', fontSize: '0.76rem', color: '#94A3B8' }}>
                {item.category} · ₹{item.price} · Qty {item.available_quantity}
              </p>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => onToggleAvailability(item.id, !item.is_available)}
                  style={{
                    padding: '0.25rem 0.55rem',
                    borderRadius: 8,
                    border: 'none',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: item.is_available ? 'rgba(16,217,138,0.16)' : 'rgba(239,68,68,0.16)',
                    color: item.is_available ? '#10D98A' : '#FCA5A5',
                  }}
                >
                  {item.is_available ? 'Available' : 'Sold Out'}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  style={{ padding: '0.25rem 0.55rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.14)', background: 'transparent', color: '#CBD5E1', fontSize: '0.72rem', cursor: 'pointer' }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  style={{ padding: '0.25rem 0.55rem', borderRadius: 8, border: '1px solid rgba(239,68,68,0.28)', background: 'transparent', color: '#FCA5A5', fontSize: '0.72rem', cursor: 'pointer' }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '0.7rem 0.85rem',
  borderRadius: 10,
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.12)',
  color: '#F8FAFC',
  fontSize: '0.88rem',
  outline: 'none',
};

const primaryBtnStyle: React.CSSProperties = {
  padding: '0.6rem 1.2rem',
  borderRadius: 10,
  border: 'none',
  background: '#10D98A',
  color: '#04120C',
  fontWeight: 700,
  fontSize: '0.86rem',
  cursor: 'pointer',
};

const secondaryBtnStyle: React.CSSProperties = {
  padding: '0.6rem 1rem',
  borderRadius: 10,
  border: '1px solid rgba(255,255,255,0.14)',
  background: 'transparent',
  color: '#CBD5E1',
  fontWeight: 600,
  fontSize: '0.86rem',
  cursor: 'pointer',
};
