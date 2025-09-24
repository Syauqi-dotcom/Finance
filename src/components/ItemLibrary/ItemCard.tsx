import React from 'react';
import { TripItem } from '../../types';
import { formatCurrency } from '../../utils/calculations';
import { ExternalLink, Edit, Copy, Trash2, Plane, Hotel, UtensilsCrossed, Car, MapPin, Package } from 'lucide-react';

interface ItemCardProps {
  item: TripItem;
  onEdit: (item: TripItem) => void;
  onDuplicate: (item: TripItem) => void;
  onDelete: (id: string) => void;
}

const typeIcons = {
  flight: Plane,
  accommodation: Hotel,
  meal: UtensilsCrossed,
  transport: Car,
  activity: MapPin,
  other: Package,
};

const typeColors = {
  flight: 'bg-blue-100 text-blue-700',
  accommodation: 'bg-emerald-100 text-emerald-700',
  meal: 'bg-orange-100 text-orange-700',
  transport: 'bg-purple-100 text-purple-700',
  activity: 'bg-pink-100 text-pink-700',
  other: 'bg-gray-100 text-gray-700',
};

export function ItemCard({ item, onEdit, onDuplicate, onDelete }: ItemCardProps) {
  const Icon = typeIcons[item.type];
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${typeColors[item.type]}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm">{item.title}</h3>
            <p className="text-xs text-gray-500 capitalize">{item.type.replace('_', ' ')}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-gray-900">
            {formatCurrency(item.total, item.currency)}
          </p>
          <p className="text-xs text-gray-500">
            {formatCurrency(item.price, item.currency)} × {item.quantity} {item.unit}
          </p>
        </div>
      </div>
      
      {item.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {item.tags.map((tag, index) => (
            <span
              key={index}
              className="inline-block px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded-md"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      
      {item.notes && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.notes}</p>
      )}
      
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <a
          href={item.bookingLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm"
        >
          <ExternalLink className="h-3 w-3" />
          <span>Booking</span>
        </a>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onEdit(item)}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Edit item"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDuplicate(item)}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Duplicate item"
          >
            <Copy className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(item.id)}
            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
            title="Delete item"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}