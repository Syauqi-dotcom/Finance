import React, { useState, useMemo } from 'react';
import { TripItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { ItemCard } from './ItemCard';
import { ItemForm } from './ItemForm';
import { Search, Filter, Plus, Package } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export function ItemLibrary() {
  const { state, dispatch } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<TripItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterTag, setFilterTag] = useState<string>('all');

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    state.items.forEach(item => {
      item.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [state.items]);

  const filteredItems = useMemo(() => {
    return state.items.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.notes?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || item.type === filterType;
      const matchesTag = filterTag === 'all' || item.tags.includes(filterTag);
      
      return matchesSearch && matchesType && matchesTag;
    });
  }, [state.items, searchTerm, filterType, filterTag]);

  const handleSubmitItem = (item: TripItem) => {
    if (editingItem) {
      dispatch({ type: 'UPDATE_ITEM', payload: item });
    } else {
      dispatch({ type: 'ADD_ITEM', payload: item });
    }
    setShowForm(false);
    setEditingItem(null);
  };

  const handleEditItem = (item: TripItem) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleDuplicateItem = (item: TripItem) => {
    const duplicatedItem: TripItem = {
      ...item,
      id: uuidv4(),
      title: `${item.title} (Copy)`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    dispatch({ type: 'ADD_ITEM', payload: duplicatedItem });
  };

  const handleDeleteItem = (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      dispatch({ type: 'DELETE_ITEM', payload: id });
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingItem(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Package className="h-6 w-6 text-gray-600" />
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Item Library</h2>
            <p className="text-sm text-gray-500">{state.items.length} items total</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Item</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
            >
              <option value="all">All Types</option>
              <option value="flight">Flight</option>
              <option value="accommodation">Accommodation</option>
              <option value="meal">Meal</option>
              <option value="transport">Transport</option>
              <option value="activity">Activity</option>
              <option value="other">Other</option>
            </select>
          </div>
          
          <div>
            <select
              value={filterTag}
              onChange={(e) => setFilterTag(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Tags</option>
              {allTags.map(tag => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {state.items.length === 0 ? 'No items yet' : 'No items match your filters'}
          </h3>
          <p className="text-gray-500 mb-4">
            {state.items.length === 0 
              ? 'Start by adding your first travel item'
              : 'Try adjusting your search or filter criteria'
            }
          </p>
          {state.items.length === 0 && (
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add Your First Item</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map(item => (
            <ItemCard
              key={item.id}
              item={item}
              onEdit={handleEditItem}
              onDuplicate={handleDuplicateItem}
              onDelete={handleDeleteItem}
            />
          ))}
        </div>
      )}

      {/* Item Form Modal */}
      {showForm && (
        <ItemForm
          item={editingItem}
          onSubmit={handleSubmitItem}
          onCancel={handleCloseForm}
        />
      )}
    </div>
  );
}