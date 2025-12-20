'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/Button';
import { Plus, Edit, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';

interface Rule {
  id: string;
  name: string;
  condition: {
    field: string;
    operator: string;
    value: string | number;
  };
  action: {
    rename?: string;
    account?: string;
    category?: string;
    memo?: string;
    class?: string;
    splits?: Array<{
      account: string;
      amount: number;
      memo?: string;
      class?: string;
    }>;
  };
  isActive: boolean;
}

export default function RulesPage() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [editingRule, setEditingRule] = useState<Rule | null>(null);

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    try {
      const res = await fetch('/api/rules');
      if (res.ok) {
        const data = await res.json();
        setRules(data.rules);
      }
    } catch (error) {
      console.error('Failed to fetch rules:', error);
    }
  };

  const toggleRule = async (id: string, isActive: boolean) => {
    try {
      await fetch(`/api/rules/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      });
      fetchRules();
    } catch (error) {
      console.error('Failed to toggle rule:', error);
    }
  };

  const deleteRule = async (id: string) => {
    if (!confirm('Delete this rule?')) return;
    
    try {
      await fetch(`/api/rules/${id}`, { method: 'DELETE' });
      fetchRules();
    } catch (error) {
      console.error('Failed to delete rule:', error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Transaction Rules</h1>
            <p className="text-gray-600 mt-1">
              Automate categorization, renaming, and account assignment
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingRule(null);
              setShowEditor(true);
            }}
            className="flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create Rule
          </Button>
        </div>

        {rules.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No rules created yet</p>
            <Button variant="outline" onClick={() => setShowEditor(true)}>
              Create Your First Rule
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className={`border rounded-lg p-4 ${
                  rule.isActive ? 'border-gray-200' : 'border-gray-100 bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{rule.name}</h3>
                      {!rule.isActive && (
                        <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">
                          Inactive
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <div>
                        <strong>When:</strong> {rule.condition.field} {rule.condition.operator} "{rule.condition.value}"
                      </div>
                      <div>
                        <strong>Then:</strong>{' '}
                        {rule.action.rename && `Rename to "${rule.action.rename}"`}
                        {rule.action.account && ` → ${rule.action.account}`}
                        {rule.action.class && ` (Class: ${rule.action.class})`}
                        {rule.action.splits && ` [${rule.action.splits.length} splits]`}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleRule(rule.id, rule.isActive)}
                      className="p-2 hover:bg-gray-100 rounded"
                      title={rule.isActive ? 'Deactivate' : 'Activate'}
                    >
                      {rule.isActive ? (
                        <ToggleRight className="w-6 h-6 text-green-600" />
                      ) : (
                        <ToggleLeft className="w-6 h-6 text-gray-400" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setEditingRule(rule);
                        setShowEditor(true);
                      }}
                      className="p-2 hover:bg-gray-100 rounded"
                    >
                      <Edit className="w-5 h-5 text-gray-600" />
                    </button>
                    <button
                      onClick={() => deleteRule(rule.id)}
                      className="p-2 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showEditor && (
        <RuleEditor
          rule={editingRule}
          onClose={() => {
            setShowEditor(false);
            setEditingRule(null);
          }}
          onSave={() => {
            fetchRules();
            setShowEditor(false);
            setEditingRule(null);
          }}
        />
      )}
    </div>
  );
}

function RuleEditor({
  rule,
  onClose,
  onSave,
}: {
  rule: Rule | null;
  onClose: () => void;
  onSave: () => void;
}) {
  const [formData, setFormData] = useState({
    name: rule?.name || '',
    conditionField: rule?.condition.field || 'description',
    conditionOperator: rule?.condition.operator || 'contains',
    conditionValue: rule?.condition.value || '',
    rename: rule?.action.rename || '',
    account: rule?.action.account || '',
    category: rule?.action.category || '',
    memo: rule?.action.memo || '',
    class: rule?.action.class || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      name: formData.name,
      condition: {
        field: formData.conditionField,
        operator: formData.conditionOperator,
        value: formData.conditionValue,
      },
      action: {
        rename: formData.rename || undefined,
        account: formData.account || undefined,
        category: formData.category || undefined,
        memo: formData.memo || undefined,
        class: formData.class || undefined,
      },
      isActive: true,
    };

    try {
      const url = rule ? `/api/rules/${rule.id}` : '/api/rules';
      const method = rule ? 'PATCH' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        onSave();
      }
    } catch (error) {
      console.error('Failed to save rule:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold">{rule ? 'Edit Rule' : 'Create New Rule'}</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rule Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              placeholder="e.g., Starbucks Coffee Expense"
              required
            />
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h3 className="font-semibold text-gray-900 mb-3">Condition (When)</h3>
            
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Field</label>
                <select
                  value={formData.conditionField}
                  onChange={(e) => setFormData({ ...formData, conditionField: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="description">Description</option>
                  <option value="amount">Amount</option>
                  <option value="type">Type</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Operator</label>
                <select
                  value={formData.conditionOperator}
                  onChange={(e) => setFormData({ ...formData, conditionOperator: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="contains">Contains</option>
                  <option value="equals">Equals</option>
                  <option value="starts_with">Starts with</option>
                  <option value="ends_with">Ends with</option>
                  <option value="greater_than">Greater than</option>
                  <option value="less_than">Less than</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Value</label>
                <input
                  type="text"
                  value={formData.conditionValue}
                  onChange={(e) => setFormData({ ...formData, conditionValue: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="STARBUCKS"
                  required
                />
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h3 className="font-semibold text-gray-900 mb-3">Action (Then)</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Rename To (Optional)
                </label>
                <input
                  type="text"
                  value={formData.rename}
                  onChange={(e) => setFormData({ ...formData, rename: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Starbucks Coffee"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Account
                </label>
                <input
                  type="text"
                  value={formData.account}
                  onChange={(e) => setFormData({ ...formData, account: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Business:Meals & Entertainment"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Class (Optional)
                </label>
                <input
                  type="text"
                  value={formData.class}
                  onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="e.g., Client A"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Memo (Optional)
                </label>
                <input
                  type="text"
                  value={formData.memo}
                  onChange={(e) => setFormData({ ...formData, memo: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Additional notes"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {rule ? 'Update Rule' : 'Create Rule'}
            </Button>
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}









