'use client';

import { useEffect, useState } from 'react';
import { Trash2, Edit, Plus, Save, X, Power, PowerOff } from 'lucide-react';

interface RuleCondition {
  field: 'description' | 'amount' | 'date' | 'type';
  operator: 'contains' | 'equals' | 'greater_than' | 'less_than' | 'starts_with' | 'ends_with';
  value: string | number;
}

interface RuleAction {
  rename?: string;
  account?: string;
  category?: string;
  memo?: string;
  class?: string;
  payee?: string;
  markAsTransfer?: boolean;
}

interface Rule {
  id: string;
  name: string;
  description?: string;
  condition: RuleCondition;
  action: RuleAction;
  priority: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function RulesPage() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingRule, setEditingRule] = useState<Rule | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [qbLists, setQbLists] = useState<any>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    conditionField: 'description' as RuleCondition['field'],
    conditionOperator: 'contains' as RuleCondition['operator'],
    conditionValue: '',
    actionRename: '',
    actionAccount: '',
    actionCategory: '',
    actionMemo: '',
    actionClass: '',
    actionPayee: '',
    actionMarkAsTransfer: false,
    priority: 0,
    isActive: true,
  });

  useEffect(() => {
    fetchRules();
    fetchQBLists();
  }, []);

  const fetchRules = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/rules');
      const data = await res.json();
      setRules(data.rules || []);
    } catch (err) {
      setError('Failed to load rules');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchQBLists = async () => {
    try {
      const res = await fetch('/api/qb-lists');
      const data = await res.json();
      setQbLists(data.lists || {});
    } catch (err) {
      console.error('Failed to load QB lists:', err);
    }
  };

  const handleCreateRule = async () => {
    try {
      const condition: RuleCondition = {
        field: formData.conditionField,
        operator: formData.conditionOperator,
        value: formData.conditionField === 'amount' 
          ? parseFloat(formData.conditionValue) 
          : formData.conditionValue,
      };

      const action: RuleAction = {};
      if (formData.actionRename) action.rename = formData.actionRename;
      if (formData.actionAccount) action.account = formData.actionAccount;
      if (formData.actionCategory) action.category = formData.actionCategory;
      if (formData.actionMemo) action.memo = formData.actionMemo;
      if (formData.actionClass) action.class = formData.actionClass;
      if (formData.actionPayee) action.payee = formData.actionPayee;
      if (formData.actionMarkAsTransfer) action.markAsTransfer = true;

      const res = await fetch('/api/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          condition,
          action,
          priority: formData.priority,
          isActive: formData.isActive,
        }),
      });

      if (!res.ok) throw new Error('Failed to create rule');

      await fetchRules();
      resetForm();
      setShowCreateForm(false);
    } catch (err) {
      setError('Failed to create rule');
      console.error(err);
    }
  };

  const handleUpdateRule = async (ruleId: string) => {
    try {
      const condition: RuleCondition = {
        field: formData.conditionField,
        operator: formData.conditionOperator,
        value: formData.conditionField === 'amount' 
          ? parseFloat(formData.conditionValue) 
          : formData.conditionValue,
      };

      const action: RuleAction = {};
      if (formData.actionRename) action.rename = formData.actionRename;
      if (formData.actionAccount) action.account = formData.actionAccount;
      if (formData.actionCategory) action.category = formData.actionCategory;
      if (formData.actionMemo) action.memo = formData.actionMemo;
      if (formData.actionClass) action.class = formData.actionClass;
      if (formData.actionPayee) action.payee = formData.actionPayee;
      if (formData.actionMarkAsTransfer) action.markAsTransfer = true;

      const res = await fetch(`/api/rules/${ruleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          condition,
          action,
          priority: formData.priority,
          isActive: formData.isActive,
        }),
      });

      if (!res.ok) throw new Error('Failed to update rule');

      await fetchRules();
      setEditingRule(null);
      resetForm();
    } catch (err) {
      setError('Failed to update rule');
      console.error(err);
    }
  };

  const handleDeleteRule = async (ruleId: string) => {
    if (!confirm('Are you sure you want to delete this rule?')) return;

    try {
      const res = await fetch(`/api/rules/${ruleId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete rule');

      await fetchRules();
    } catch (err) {
      setError('Failed to delete rule');
      console.error(err);
    }
  };

  const handleToggleActive = async (rule: Rule) => {
    try {
      const res = await fetch(`/api/rules/${rule.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !rule.isActive }),
      });

      if (!res.ok) throw new Error('Failed to toggle rule');

      await fetchRules();
    } catch (err) {
      setError('Failed to toggle rule');
      console.error(err);
    }
  };

  const startEditing = (rule: Rule) => {
    setEditingRule(rule);
    setFormData({
      name: rule.name,
      description: rule.description || '',
      conditionField: rule.condition.field,
      conditionOperator: rule.condition.operator,
      conditionValue: String(rule.condition.value),
      actionRename: rule.action.rename || '',
      actionAccount: rule.action.account || '',
      actionCategory: rule.action.category || '',
      actionMemo: rule.action.memo || '',
      actionClass: rule.action.class || '',
      actionPayee: rule.action.payee || '',
      actionMarkAsTransfer: rule.action.markAsTransfer || false,
      priority: rule.priority,
      isActive: rule.isActive,
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      conditionField: 'description',
      conditionOperator: 'contains',
      conditionValue: '',
      actionRename: '',
      actionAccount: '',
      actionCategory: '',
      actionMemo: '',
      actionClass: '',
      actionPayee: '',
      actionMarkAsTransfer: false,
      priority: 0,
      isActive: true,
    });
  };

  const getConditionDisplay = (condition: RuleCondition) => {
    const operatorText = {
      contains: 'contains',
      equals: 'equals',
      starts_with: 'starts with',
      ends_with: 'ends with',
      greater_than: '>',
      less_than: '<',
    };
    return `${condition.field} ${operatorText[condition.operator]} "${condition.value}"`;
  };

  const getActionDisplay = (action: RuleAction) => {
    const actions = [];
    if (action.rename) actions.push(`Rename: "${action.rename}"`);
    if (action.account) actions.push(`Account: ${action.account}`);
    if (action.category) actions.push(`Category: ${action.category}`);
    if (action.payee) actions.push(`Payee: ${action.payee}`);
    if (action.class) actions.push(`Class: ${action.class}`);
    if (action.memo) actions.push(`Memo: "${action.memo}"`);
    if (action.markAsTransfer) actions.push('Mark as Transfer');
    return actions.join(', ') || 'No actions';
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-center">Loading rules...</div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Automation Rules</h1>
        <p className="text-gray-600">
          Create rules to automatically categorize transactions. Save hours of manual work!
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Create New Rule Button */}
      {!showCreateForm && !editingRule && (
        <button
          onClick={() => setShowCreateForm(true)}
          className="mb-6 flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          Create New Rule
        </button>
      )}

      {/* Create/Edit Form */}
      {(showCreateForm || editingRule) && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">
            {editingRule ? 'Edit Rule' : 'Create New Rule'}
          </h2>

          <div className="space-y-4">
            {/* Rule Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rule Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Starbucks Coffee"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (optional)
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="What does this rule do?"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Condition Section */}
            <div className="border-t pt-4">
              <h3 className="font-semibold mb-3">When (Condition) *</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Field</label>
                  <select
                    value={formData.conditionField}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      conditionField: e.target.value as RuleCondition['field'],
                      conditionOperator: e.target.value === 'amount' ? 'equals' : 'contains'
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      conditionOperator: e.target.value as RuleCondition['operator'] 
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {formData.conditionField === 'amount' ? (
                      <>
                        <option value="equals">Equals</option>
                        <option value="greater_than">Greater than</option>
                        <option value="less_than">Less than</option>
                      </>
                    ) : (
                      <>
                        <option value="contains">Contains</option>
                        <option value="equals">Equals</option>
                        <option value="starts_with">Starts with</option>
                        <option value="ends_with">Ends with</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Value</label>
                  <input
                    type={formData.conditionField === 'amount' ? 'number' : 'text'}
                    value={formData.conditionValue}
                    onChange={(e) => setFormData({ ...formData, conditionValue: e.target.value })}
                    placeholder={formData.conditionField === 'amount' ? '100.00' : 'STARBUCKS'}
                    step={formData.conditionField === 'amount' ? '0.01' : undefined}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Action Section */}
            <div className="border-t pt-4">
              <h3 className="font-semibold mb-3">Then (Actions)</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Rename To</label>
                  <input
                    type="text"
                    value={formData.actionRename}
                    onChange={(e) => setFormData({ ...formData, actionRename: e.target.value })}
                    placeholder="Coffee"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Account</label>
                  {qbLists?.accounts?.length > 0 ? (
                    <select
                      value={formData.actionAccount}
                      onChange={(e) => setFormData({ ...formData, actionAccount: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select account...</option>
                      {qbLists.accounts.map((acc: any) => (
                        <option key={acc.name} value={acc.name}>
                          {acc.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={formData.actionAccount}
                      onChange={(e) => setFormData({ ...formData, actionAccount: e.target.value })}
                      placeholder="Business:Meals & Entertainment"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Category</label>
                  <input
                    type="text"
                    value={formData.actionCategory}
                    onChange={(e) => setFormData({ ...formData, actionCategory: e.target.value })}
                    placeholder="Food & Beverages"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Payee</label>
                  {qbLists?.customers?.length > 0 || qbLists?.vendors?.length > 0 ? (
                    <select
                      value={formData.actionPayee}
                      onChange={(e) => setFormData({ ...formData, actionPayee: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select payee...</option>
                      {qbLists.customers?.map((c: any) => (
                        <option key={c.name} value={c.name}>{c.name} (Customer)</option>
                      ))}
                      {qbLists.vendors?.map((v: any) => (
                        <option key={v.name} value={v.name}>{v.name} (Vendor)</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={formData.actionPayee}
                      onChange={(e) => setFormData({ ...formData, actionPayee: e.target.value })}
                      placeholder="Vendor or Customer name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Class</label>
                  {qbLists?.classes?.length > 0 ? (
                    <select
                      value={formData.actionClass}
                      onChange={(e) => setFormData({ ...formData, actionClass: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select class...</option>
                      {qbLists.classes.map((cls: any) => (
                        <option key={cls.name} value={cls.name}>
                          {cls.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={formData.actionClass}
                      onChange={(e) => setFormData({ ...formData, actionClass: e.target.value })}
                      placeholder="Client A"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Memo</label>
                  <input
                    type="text"
                    value={formData.actionMemo}
                    onChange={(e) => setFormData({ ...formData, actionMemo: e.target.value })}
                    placeholder="Optional note"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.actionMarkAsTransfer}
                    onChange={(e) => setFormData({ ...formData, actionMarkAsTransfer: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Mark as Transfer</span>
                </label>
              </div>
            </div>

            {/* Priority and Active */}
            <div className="grid grid-cols-2 gap-4 border-t pt-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Priority (0 = highest)
                </label>
                <input
                  type="number"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 pt-7">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Rule is Active</span>
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              {editingRule ? (
                <>
                  <button
                    onClick={() => handleUpdateRule(editingRule.id)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Save size={18} />
                    Save Changes
                  </button>
                  <button
                    onClick={() => {
                      setEditingRule(null);
                      resetForm();
                    }}
                    className="flex items-center gap-2 bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    <X size={18} />
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleCreateRule}
                    disabled={!formData.name || !formData.conditionValue}
                    className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save size={18} />
                    Create Rule
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateForm(false);
                      resetForm();
                    }}
                    className="flex items-center gap-2 bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    <X size={18} />
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rules List */}
      <div className="space-y-4">
        {rules.length === 0 ? (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
            <p className="text-gray-600 mb-2">No rules created yet</p>
            <p className="text-sm text-gray-500">
              Create your first rule to automate transaction categorization
            </p>
          </div>
        ) : (
          rules.map((rule) => (
            <div
              key={rule.id}
              className={`bg-white border rounded-lg p-6 shadow-sm transition-all ${
                rule.isActive ? 'border-gray-200' : 'border-gray-300 opacity-60'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold">{rule.name}</h3>
                    {!rule.isActive && (
                      <span className="px-2 py-1 bg-gray-200 text-gray-600 text-xs rounded">
                        Inactive
                      </span>
                    )}
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      Priority: {rule.priority}
                    </span>
                  </div>
                  
                  {rule.description && (
                    <p className="text-sm text-gray-600 mb-3">{rule.description}</p>
                  )}

                  <div className="space-y-2 text-sm">
                    <div className="flex gap-2">
                      <span className="font-medium text-gray-700">When:</span>
                      <span className="text-gray-600">{getConditionDisplay(rule.condition)}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="font-medium text-gray-700">Then:</span>
                      <span className="text-gray-600">{getActionDisplay(rule.action)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleToggleActive(rule)}
                    className={`p-2 rounded-lg transition-colors ${
                      rule.isActive
                        ? 'bg-green-100 text-green-600 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                    }`}
                    title={rule.isActive ? 'Disable rule' : 'Enable rule'}
                  >
                    {rule.isActive ? <Power size={18} /> : <PowerOff size={18} />}
                  </button>
                  <button
                    onClick={() => startEditing(rule)}
                    className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                    title="Edit rule"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDeleteRule(rule.id)}
                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                    title="Delete rule"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Info Section */}
      {!qbLists?.accounts && (
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            💡 <strong>Tip:</strong> Import your QuickBooks lists from the{' '}
            <a href="/dashboard/qb-lists" className="underline font-medium">
              QB Lists page
            </a>{' '}
            to get autocomplete dropdowns for accounts, classes, and payees.
          </p>
        </div>
      )}
    </div>
  );
}










