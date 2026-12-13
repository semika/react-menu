import React, { useState, useMemo, useCallback } from "react";
import "./ChallengeConfigForm.css";
import { API_BASE_URL, CHALLENGE_ID } from "../../config";

/**
 * ChallengeConfigForm
 *
 * Dynamically renders a challenge/event configuration form based on an
 * array of event type templates, as returned by GET /v1.0/challenge/templates
 * (snake_case keys: condition_schema, supported_reward_types, reward_config, ...).
 * Submits challenge definitions with snake_case keys, matching the API.
 *
 * Usage:
 *   <ChallengeConfigForm
 *     templates={eventTemplates}
 *     stores={[{ id: 'store-1', name: 'Downtown' }, ...]}
 *     discountOptions={[{ id: 'uuid-1', name: '10% off' }, ...]}
 *     onSubmit={(payload, response) => console.log(payload, response)}
 *     onAuthTokenChange={() => loadTemplates()}   // optional: reload after a new token is pasted
 *   />
 *
 * Testing only: the form shows an "Auth token" field. The pasted token is kept in localStorage and
 * sent as "Authorization: Bearer <token>" when saving. The host page can reuse it to load templates:
 *   import ChallengeConfigForm, { getTestAuthHeaders } from "./ChallengeConfigForm";
 *   const res = await fetch("http://localhost:8080/v1.0/challenge/templates", { headers: getTestAuthHeaders() });
 *   const data = res.ok ? await res.json() : [];
 *
 * Pair this component with ChallengeConfigForm.css for styling.
 */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const OPERATOR_LABELS = {
  GREATER_THAN: ">",
  GREATER_THAN_OR_EQUAL: ">=",
  LESS_THAN: "<",
  LESS_THAN_OR_EQUAL: "<=",
  EQUALS: "=",
  NOT_EQUALS: "!=",
  IN: "is one of",
  CONTAINS_ANY: "contains any of",
  BETWEEN: "between",
};

// Reward card copy. The discount description depends on the reward's execution_phase in the
// template's reward_config (CART = current cart, ORDER_COMPLETION = future order; default ORDER_COMPLETION).
const REWARD_CARD_COPY = {
  ADD_POINTS: {
    title: "Loyalty points",
    icon: "ti-star",
    description: () => "Add a fixed number of points",
  },
  ADD_POINTS_MULTIPLIED: {
    title: "Multiplied points",
    icon: "ti-trending-up",
    description: () => "Multiply the usual points for this order",
  },
  ADD_DISCOUNT: {
    title: "Discount",
    icon: "ti-tag",
    description: (phase) =>
      phase === "CART"
        ? "Applied to the customer's cart during the challenge window"
        : "Assigned to the customer for a future order",
  },
};

const REWARD_FIELD_HINTS = {
  multiplier: "Must be greater than 1, e.g. 1.5 = 50% more points than usual",
};

const API_ENDPOINT = `${API_BASE_URL}/v1.0/challenge/${CHALLENGE_ID}/definitions`;

// ---------------------------------------------------------------------------
// Test-only auth token (pasted from Postman, kept in this browser's localStorage)
// ---------------------------------------------------------------------------

export const TEST_AUTH_TOKEN_STORAGE_KEY = "challengeConfigForm.testAuthToken";

function normalizeToken(value) {
  return (value || "").trim().replace(/^Bearer\s+/i, "");
}

function readStoredToken() {
  try {
    return normalizeToken(window.localStorage.getItem(TEST_AUTH_TOKEN_STORAGE_KEY));
  } catch {
    return "";
  }
}

function storeToken(value) {
  try {
    const token = normalizeToken(value);
    if (token) {
      window.localStorage.setItem(TEST_AUTH_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TEST_AUTH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // localStorage unavailable (e.g. private mode): the token still works for this page load
  }
}

/**
 * Authorization header for test calls, e.g. when the host page loads templates:
 *   fetch(".../v1.0/challenge/templates", { headers: getTestAuthHeaders() })
 */
export function getTestAuthHeaders(token = readStoredToken()) {
  const normalized = normalizeToken(token);
  return normalized ? { Authorization: `Bearer ${normalized}` } : {};
}

function TestAuthTokenField({ value, onChange }) {
  return (
    <div className="ccf-test-auth">
      <div className="ccf-test-auth__header">
        <label htmlFor="ccf-test-auth-token" className="ccf-field__label ccf-field__label--tight">
          Auth token
        </label>
        <span className="ccf-test-auth__badge">Testing only</span>
      </div>
      <input
        id="ccf-test-auth-token"
        type="password"
        autoComplete="off"
        spellCheck={false}
        className="ccf-input ccf-input--full"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the token from Postman"
      />
      <p className="ccf-help-text">
        Sent as <code>Authorization: Bearer …</code> and kept in this browser's localStorage. A leading
        "Bearer " is removed automatically.
      </p>
    </div>
  );
}

const DEFAULT_STORES = [
  { id: "store-001", name: "Downtown Outlet" },
  { id: "store-002", name: "Mall Plaza" },
  { id: "store-003", name: "Westside Branch" },
  { id: "store-004", name: "Airport Kiosk" },
  { id: "store-005", name: "Online Warehouse" },
];

const DEFAULT_BRAND_OPTIONS = [
  { brand_id: "brand01", brand_name: "Brand One" },
  { brand_id: "brand02", brand_name: "Brand Two" },
  { brand_id: "brand03", brand_name: "Brand Three" },
];

const DEFAULT_CATEGORY_OPTIONS = [
  { category_id: "11111111-1111-1111-1111-111111111111", category_name: "Category One" },
  { category_id: "22222222-2222-2222-2222-222222222222", category_name: "Category Two" },
  { category_id: "33333333-3333-3333-3333-333333333333", category_name: "Category Three" },
];

const DEFAULT_PRODUCT_OPTIONS = [
  { product_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", product_name: "Product One" },
  { product_id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", product_name: "Product Two" },
  { product_id: "cccccccc-cccc-cccc-cccc-cccccccccccc", product_name: "Product Three" },
];

const DEFAULT_DISCOUNT_OPTIONS_RAW = [
  { discount_id: "97cf7ece-8ae0-4b25-8518-79f057fbe459", discount_name: "Saturday deal 10% off" },
  { discount_id: "b3f1c9d2-4e2a-4c2b-9a3d-1e2f3a4b5c6d", discount_name: "Flat $5 off" },
  { discount_id: "d4e5f6a7-b8c9-4d0e-9f1a-2b3c4d5e6f7a", discount_name: "Free shipping" },
];

const DEFAULT_DISCOUNT_OPTIONS = DEFAULT_DISCOUNT_OPTIONS_RAW.map((d) => ({
  id: d.discount_id,
  name: d.discount_name,
}));

// Normalize the dummy server-shaped option lists into { value, label } pairs
// keyed by condition field name.
const DEFAULT_FIELD_OPTIONS = {
  brand_id: DEFAULT_BRAND_OPTIONS.map((o) => ({ value: o.brand_id, label: o.brand_name })),
  category_id: DEFAULT_CATEGORY_OPTIONS.map((o) => ({ value: o.category_id, label: o.category_name })),
  product_id: DEFAULT_PRODUCT_OPTIONS.map((o) => ({ value: o.product_id, label: o.product_name })),
};

function defaultValueForDataType(dataType) {
  switch (dataType) {
    case "INTEGER":
    case "DECIMAL":
      return "";
    case "BOOLEAN":
      return false;
    default:
      return "";
  }
}

function toIsoLocal(datetimeLocalValue) {
  if (!datetimeLocalValue) return "";
  return datetimeLocalValue.length === 16 ? `${datetimeLocalValue}:00` : datetimeLocalValue;
}

function buildInitialConditionGroups(conditionSchema) {
  const requiredFields = (conditionSchema || []).filter((c) => c.required);
  if (requiredFields.length === 0) {
    return [[]];
  }
  const firstGroup = requiredFields.map((cond) => ({
    field: cond.field,
    operator: cond.operators?.[0] || "EQUALS",
    value: defaultValueForDataType(cond.data_type),
  }));
  return [firstGroup];
}

// Selected rewards keyed by reward type: { ADD_POINTS_MULTIPLIED: { multiplier: "1.5" }, ... }.
// Each type can be selected at most once; nothing is selected initially.
function buildInitialRewardState() {
  return {};
}

function buildDefaultRewardFields(template, rewardType) {
  const fields = {};
  (template.reward_config?.[rewardType]?.fields || []).forEach((f) => {
    fields[f.field] = defaultValueForDataType(f.data_type);
  });
  return fields;
}

function buildRewardMetadata(rewardType, fields) {
  switch (rewardType) {
    case "ADD_POINTS":
      return { points_value: fields.points_value };
    case "ADD_DISCOUNT":
      return { discount_id: fields.discount_id };
    case "ADD_POINTS_MULTIPLIED":
      return { multiplier: fields.multiplier };
    default:
      return { ...fields };
  }
}

function buildRewardValue(rewardType, fields) {
  switch (rewardType) {
    case "ADD_POINTS":
      return fields.points_value;
    case "ADD_DISCOUNT":
      return fields.discount_id;
    case "ADD_POINTS_MULTIPLIED":
      return fields.multiplier;
    default:
      return "";
  }
}

// ---------------------------------------------------------------------------
// Field renderers
// ---------------------------------------------------------------------------

// BETWEEN on TIME is stored as "HH:mm,HH:mm" (start inclusive, end exclusive)
function TimeRangeInput({ value, onChange }) {
  const [from = "", to = ""] = typeof value === "string" && value ? value.split(",") : [];
  const update = (nextFrom, nextTo) => onChange(`${nextFrom},${nextTo}`);
  return (
    <div className="ccf-time-range">
      <input type="time" className="ccf-input" aria-label="From" value={from} onChange={(e) => update(e.target.value, to)} />
      <span className="ccf-time-range__separator">to</span>
      <input type="time" className="ccf-input" aria-label="To" value={to} onChange={(e) => update(from, e.target.value)} />
    </div>
  );
}

function ValueInput({ dataType, operator, options, entityOptions, value, onChange, placeholder }) {
  if (operator === "BETWEEN" && dataType === "TIME") {
    return <TimeRangeInput value={value} onChange={onChange} />;
  }

  const isMultiOperator = operator === "CONTAINS_ANY" || operator === "IN";

  // entityOptions: [{ value, label }] sourced from the server (brands, categories, products, etc.)
  if (entityOptions && entityOptions.length > 0) {
    if (isMultiOperator) {
      const selected = Array.isArray(value) ? value : [];
      return (
        <EntityMultiSelect
          options={entityOptions}
          selected={selected}
          onChange={onChange}
          placeholder="Select..."
        />
      );
    }
    return (
      <select className="ccf-select" value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select...</option>
        {entityOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  }

  if (options && options.length > 0) {
    if (isMultiOperator) {
      const selected = Array.isArray(value) ? value : [];
      const toggle = (opt) => {
        if (selected.includes(opt)) {
          onChange(selected.filter((v) => v !== opt));
        } else {
          onChange([...selected, opt]);
        }
      };
      return (
        <div className="ccf-pill-group">
          {options.map((opt) => {
            const active = selected.includes(opt);
            return (
              <button
                type="button"
                key={opt}
                onClick={() => toggle(opt)}
                className={`ccf-pill ${active ? "ccf-pill--active" : ""}`}
              >
                {opt.replaceAll("_", " ").toLowerCase()}
              </button>
            );
          })}
        </div>
      );
    }
    return (
      <select className="ccf-select" value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select...</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt.replaceAll("_", " ").toLowerCase()}
          </option>
        ))}
      </select>
    );
  }

  if (isMultiOperator) {
    const text = Array.isArray(value) ? value.join(", ") : value || "";
    return (
      <input
        type="text"
        className="ccf-input"
        placeholder={placeholder || "Enter comma-separated IDs"}
        value={text}
        onChange={(e) =>
          onChange(
            e.target.value
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          )
        }
      />
    );
  }

  switch (dataType) {
    case "INTEGER":
      return (
        <input
          type="number"
          step="1"
          className="ccf-input"
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        />
      );
    case "DECIMAL":
      return (
        <input
          type="number"
          step="0.01"
          className="ccf-input"
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        />
      );
    case "BOOLEAN":
      return (
        <label className="ccf-checkbox-label ccf-checkbox-label--inline">
          <input
            type="checkbox"
            className="ccf-checkbox"
            checked={!!value}
            onChange={(e) => onChange(e.target.checked)}
          />
          <span className="ccf-checkbox-text">{value ? "True" : "False"}</span>
        </label>
      );
    case "UUID":
    case "STRING":
    default:
      return (
        <input
          type="text"
          className="ccf-input"
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}

function ConditionInstanceRow({ instance, schemaByField, fieldOptionsMap, onChangeOperator, onChangeValue, onRemove, isRequired }) {
  const schema = schemaByField[instance.field];
  if (!schema) return null;
  const { label, data_type: dataType, operators, options } = schema;
  const entityOptions = fieldOptionsMap?.[instance.field];

  const handleOperatorChange = (operator) => {
    const wasMulti = instance.operator === "CONTAINS_ANY" || instance.operator === "IN";
    const isMulti = operator === "CONTAINS_ANY" || operator === "IN";
    let value = instance.value;
    if (wasMulti !== isMulti) {
      value = isMulti ? [] : defaultValueForDataType(dataType);
    }
    onChangeOperator(operator, value);
  };

  return (
    <div className="ccf-condition-row">
      <div className="ccf-condition-row__label">
        <span className="ccf-condition-row__field-name">{label}</span>
        {isRequired && <span className="ccf-badge ccf-badge--required">required</span>}
      </div>
      <select className="ccf-select ccf-condition-row__operator" value={instance.operator} onChange={(e) => handleOperatorChange(e.target.value)}>
        {operators.map((op) => (
          <option key={op} value={op}>
            {OPERATOR_LABELS[op] || op}
          </option>
        ))}
      </select>
      <div className="ccf-condition-row__value">
        <ValueInput
          dataType={dataType}
          operator={instance.operator}
          options={options}
          entityOptions={entityOptions}
          value={instance.value}
          onChange={onChangeValue}
        />
      </div>
      {isRequired ? (
        <span className="ccf-condition-row__remove-spacer" />
      ) : (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove condition: ${label}`}
          className="ccf-icon-button ccf-condition-row__remove"
        >
          <i className="ti ti-x" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function ConditionGroup({
  group,
  groupIndex,
  conditionSchema,
  schemaByField,
  fieldOptionsMap,
  requiredFields,
  onChangeInstance,
  onRemoveInstance,
  onAddInstance,
  onRemoveGroup,
  showGroupLabel,
  canRemoveGroup,
}) {
  const usedFields = new Set(group.map((g) => g.field));
  const availableFields = conditionSchema.filter((c) => !usedFields.has(c.field));

  return (
    <div className="ccf-condition-group">
      <div className="ccf-condition-group__header">
        <span className="ccf-condition-group__title">
          {showGroupLabel ? `OR — Group ${groupIndex + 1}` : `Group ${groupIndex + 1}`}
        </span>
        {canRemoveGroup && (
          <button type="button" onClick={onRemoveGroup} className="ccf-text-button ccf-text-button--danger">
            <i className="ti ti-trash" aria-hidden="true" />
            Remove group
          </button>
        )}
      </div>

      {group.length === 0 && <p className="ccf-empty-hint">No conditions in this group yet.</p>}

      <div className="ccf-condition-group__list">
        {group.map((instance, idx) => (
          <React.Fragment key={instance.field}>
            <ConditionInstanceRow
              instance={instance}
              schemaByField={schemaByField}
              fieldOptionsMap={fieldOptionsMap}
              isRequired={requiredFields.has(instance.field)}
              onChangeOperator={(operator, value) => onChangeInstance(groupIndex, idx, { ...instance, operator, value })}
              onChangeValue={(value) => onChangeInstance(groupIndex, idx, { ...instance, value })}
              onRemove={() => onRemoveInstance(groupIndex, idx)}
            />
            {idx < group.length - 1 && <div className="ccf-and-divider">AND</div>}
          </React.Fragment>
        ))}
      </div>

      {availableFields.length > 0 && (
        <select
          className="ccf-select ccf-condition-group__add"
          value=""
          onChange={(e) => {
            if (e.target.value) onAddInstance(groupIndex, e.target.value);
          }}
        >
          <option value="">+ Add condition to this group...</option>
          {availableFields.map((c) => (
            <option key={c.field} value={c.field}>
              {c.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

function FixedConditionBadge({ condition }) {
  const niceField = condition.field.replaceAll("_", " ");
  return (
    <span className="ccf-fixed-condition">
      <i className="ti ti-lock" aria-hidden="true" />
      {niceField} {OPERATOR_LABELS[condition.operator] || condition.operator} {String(condition.value)}
    </span>
  );
}

function StoreMultiSelect({ stores, selectedIds, allSelected, onChange }) {
  const [open, setOpen] = useState(false);
  const containerRef = React.useRef(null);

  React.useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const toggleAllStores = () => {
    onChange({ allSelected: true, storeIds: [] });
  };

  const toggleStore = (storeId) => {
    if (allSelected) {
      onChange({ allSelected: false, storeIds: [storeId] });
      return;
    }
    const isSelected = selectedIds.includes(storeId);
    const next = isSelected ? selectedIds.filter((id) => id !== storeId) : [...selectedIds, storeId];
    onChange({ allSelected: false, storeIds: next });
  };

  const summaryLabel = allSelected
    ? "All Stores"
    : selectedIds.length === 0
    ? "Select stores..."
    : selectedIds.length === 1
    ? stores.find((s) => s.id === selectedIds[0])?.name || "1 store selected"
    : `${selectedIds.length} stores selected`;

  return (
    <div ref={containerRef} className="ccf-multiselect">
      <button type="button" onClick={() => setOpen((o) => !o)} className="ccf-multiselect__trigger">
        <span>{summaryLabel}</span>
        <i className={`ti ti-chevron-${open ? "up" : "down"}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="ccf-multiselect__panel">
          <label className="ccf-multiselect__option ccf-multiselect__option--all">
            <input type="checkbox" className="ccf-checkbox" checked={allSelected} onChange={toggleAllStores} />
            All Stores
          </label>
          {stores.map((store) => {
            const checked = !allSelected && selectedIds.includes(store.id);
            return (
              <label key={store.id} className="ccf-multiselect__option">
                <input type="checkbox" className="ccf-checkbox" checked={checked} onChange={() => toggleStore(store.id)} />
                {store.name}
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EntityMultiSelect({ options, selected, onChange, placeholder = "Select..." }) {
  const [open, setOpen] = useState(false);
  const containerRef = React.useRef(null);

  React.useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const toggle = (val) => {
    const isSelected = selected.includes(val);
    const next = isSelected ? selected.filter((v) => v !== val) : [...selected, val];
    onChange(next);
  };

  const summaryLabel =
    selected.length === 0
      ? placeholder
      : selected.length === 1
      ? options.find((o) => o.value === selected[0])?.label || "1 selected"
      : `${selected.length} selected`;

  return (
    <div ref={containerRef} className="ccf-multiselect">
      <button type="button" onClick={() => setOpen((o) => !o)} className="ccf-multiselect__trigger">
        <span>{summaryLabel}</span>
        <i className={`ti ti-chevron-${open ? "up" : "down"}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="ccf-multiselect__panel">
          {options.map((opt) => {
            const checked = selected.includes(opt.value);
            return (
              <label key={opt.value} className="ccf-multiselect__option">
                <input type="checkbox" className="ccf-checkbox" checked={checked} onChange={() => toggle(opt.value)} />
                {opt.label}
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

function RewardCard({ type, template, selected, fields, onToggle, onFieldChange, discountOptions }) {
  const config = template.reward_config?.[type] || {};
  const phase = config.execution_phase || "ORDER_COMPLETION";
  const copy = REWARD_CARD_COPY[type] || {
    title: type.replaceAll("_", " ").toLowerCase(),
    icon: "ti-gift",
    description: () => "",
  };
  const checkboxId = `ccf-reward-${type}`;

  return (
    <div className={`ccf-reward-card ${selected ? "ccf-reward-card--selected" : ""}`}>
      <label htmlFor={checkboxId} className="ccf-reward-card__header">
        <input id={checkboxId} type="checkbox" className="ccf-checkbox" checked={selected} onChange={onToggle} />
        <span className="ccf-reward-card__icon">
          <i className={`ti ${copy.icon}`} aria-hidden="true" />
        </span>
        <span className="ccf-reward-card__text">
          <span className="ccf-reward-card__title">{copy.title}</span>
          <span className="ccf-reward-card__description">{copy.description(phase)}</span>
        </span>
      </label>

      {selected && (config.fields || []).length > 0 && (
        <div className="ccf-reward-card__body">
          {config.fields.map((f) => (
            <div key={f.field} className="ccf-field">
              <label className="ccf-field__label ccf-field__label--secondary">
                {f.label}
                {f.required && <span className="ccf-required-asterisk"> *</span>}
              </label>
              {f.data_type === "UUID" && discountOptions ? (
                <select
                  className="ccf-select ccf-select--full"
                  value={fields[f.field] ?? ""}
                  onChange={(e) => onFieldChange(f.field, e.target.value)}
                >
                  <option value="">Select discount...</option>
                  {discountOptions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              ) : (
                <ValueInput dataType={f.data_type} value={fields[f.field]} onChange={(v) => onFieldChange(f.field, v)} />
              )}
              {REWARD_FIELD_HINTS[f.field] && <p className="ccf-help-text">{REWARD_FIELD_HINTS[f.field]}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RewardSection({ template, rewardState, onChange, discountOptions }) {
  // Only the reward types this event type supports are offered
  const supportedRewardTypes = template.supported_reward_types || [];

  const handleToggle = (type) => {
    if (rewardState[type]) {
      const { [type]: _removed, ...rest } = rewardState;
      onChange(rest);
    } else {
      onChange({ ...rewardState, [type]: buildDefaultRewardFields(template, type) });
    }
  };

  const handleFieldChange = (type, fieldKey, value) => {
    onChange({ ...rewardState, [type]: { ...rewardState[type], [fieldKey]: value } });
  };

  return (
    <div>
      <p className="ccf-help-text ccf-help-text--tight">
        Select one or more rewards to dispatch when this challenge is triggered.
      </p>
      <div className="ccf-reward-card-list">
        {supportedRewardTypes.map((type) => (
          <RewardCard
            key={type}
            type={type}
            template={template}
            selected={Boolean(rewardState[type])}
            fields={rewardState[type] || {}}
            onToggle={() => handleToggle(type)}
            onFieldChange={(fieldKey, value) => handleFieldChange(type, fieldKey, value)}
            discountOptions={discountOptions}
          />
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Error responses: { code, errors: [{ code, message }] } (mosaic-common ErrorResponseDto)
// ---------------------------------------------------------------------------

/** Joins the messages of an error response body, or returns null when it has none. */
const errorMessageOf = (body) => {
  const messages = (body?.errors || []).map((e) => e?.message).filter(Boolean);
  return messages.length > 0 ? messages.join("; ") : null;
};

// ---------------------------------------------------------------------------
// Overlap conflicts (409 response of create / update)
// ---------------------------------------------------------------------------

/**
 * Lists the active challenges a save overlapped, so the merchant knows what to narrow: dates,
 * stores, or the conditions of the named groups. The server words each line (errors[1..] of the
 * 409 body), e.g. "Lunch rush valid 2026-10-13 11:01 to 2026-10-31 11:01, all stores: your
 * condition group 1 overlaps its group 1".
 */
function OverlapConflictList({ messages }) {
  return (
    <div className="ccf-status ccf-status--error ccf-conflicts">
      <p className="ccf-conflicts__intro">Narrow the dates, stores or conditions so they no longer overlap:</p>
      <ul className="ccf-conflicts__list">
        {messages.map((message, idx) => (
          <li key={idx} className="ccf-conflicts__item">
            {message}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function ChallengeConfigForm({
  templates: templatesProp = [],
  stores = DEFAULT_STORES,
  discountOptions = DEFAULT_DISCOUNT_OPTIONS,
  fieldOptionsMap = DEFAULT_FIELD_OPTIONS,
  initialConfig = null,
  onSubmit,
  onCancel,
  onAuthTokenChange,
}) {
  // A failed templates request (e.g. 403 without a token) returns an error object, not a list
  const templates = useMemo(() => (Array.isArray(templatesProp) ? templatesProp : []), [templatesProp]);

  const [authToken, setAuthToken] = useState(() => readStoredToken());
  const handleAuthTokenChange = (value) => {
    setAuthToken(value);
    storeToken(value);
    onAuthTokenChange?.(normalizeToken(value));
  };

  const [selectedTemplateId, setSelectedTemplateId] = useState(
    initialConfig?.event_type_template_id || templates[0]?.id || ""
  );
  const [name, setName] = useState(initialConfig?.name || "");
  const [description, setDescription] = useState(initialConfig?.description || "");
  const [maxTriggerCount, setMaxTriggerCount] = useState(initialConfig?.max_trigger_count ?? "");
  const [applyToAllStores, setApplyToAllStores] = useState(initialConfig?.apply_to_all_stores ?? true);
  const [validityStart, setValidityStart] = useState(initialConfig?.validity_start || "");
  const [validityEnd, setValidityEnd] = useState(initialConfig?.validity_end || "");
  const [storeIds, setStoreIds] = useState(initialConfig?.store_ids || []);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  // One line per active challenge the last save overlapped (409 Conflict), shown under the error
  const [conflictMessages, setConflictMessages] = useState([]);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) || null,
    [templates, selectedTemplateId]
  );

  const schemaByField = useMemo(() => {
    const map = {};
    (selectedTemplate?.condition_schema || []).forEach((c) => {
      map[c.field] = c;
    });
    return map;
  }, [selectedTemplate]);

  const requiredFields = useMemo(() => {
    const set = new Set();
    (selectedTemplate?.condition_schema || []).forEach((c) => {
      if (c.required) set.add(c.field);
    });
    return set;
  }, [selectedTemplate]);

  const [conditionGroups, setConditionGroups] = useState(() =>
    selectedTemplate ? buildInitialConditionGroups(selectedTemplate.condition_schema || []) : [[]]
  );
  const [rewardState, setRewardState] = useState(() => buildInitialRewardState());

  const handleTemplateChange = useCallback(
    (templateId) => {
      setSelectedTemplateId(templateId);
      const tmpl = templates.find((t) => t.id === templateId);
      setConditionGroups(tmpl ? buildInitialConditionGroups(tmpl.condition_schema || []) : [[]]);
      setRewardState(buildInitialRewardState());
      setStoreIds([]);
      setApplyToAllStores(true);
      setErrors({});
    },
    [templates]
  );

  const handleConditionInstanceChange = useCallback((groupIndex, instanceIndex, newInstance) => {
    setConditionGroups((prev) =>
      prev.map((group, gIdx) =>
        gIdx !== groupIndex ? group : group.map((inst, iIdx) => (iIdx === instanceIndex ? newInstance : inst))
      )
    );
  }, []);

  const handleRemoveConditionInstance = useCallback((groupIndex, instanceIndex) => {
    setConditionGroups((prev) =>
      prev.map((group, gIdx) => (gIdx !== groupIndex ? group : group.filter((_, iIdx) => iIdx !== instanceIndex)))
    );
  }, []);

  const handleAddConditionInstance = useCallback(
    (groupIndex, field) => {
      const schema = (selectedTemplate?.condition_schema || []).find((c) => c.field === field);
      if (!schema) return;
      setConditionGroups((prev) =>
        prev.map((group, gIdx) =>
          gIdx !== groupIndex
            ? group
            : [
                ...group,
                {
                  field,
                  operator: schema.operators?.[0] || "EQUALS",
                  value: defaultValueForDataType(schema.data_type),
                },
              ]
        )
      );
    },
    [selectedTemplate]
  );

  // Required fields (e.g. happy-hour day and time) must be present in every OR group
  const handleAddConditionGroup = useCallback(() => {
    const prefilled = buildInitialConditionGroups(selectedTemplate?.condition_schema || [])[0];
    setConditionGroups((prev) => [...prev, prefilled]);
  }, [selectedTemplate]);

  const handleRemoveConditionGroup = useCallback((groupIndex) => {
    setConditionGroups((prev) => prev.filter((_, idx) => idx !== groupIndex));
  }, []);

  const handleStoreSelectionChange = ({ allSelected, storeIds: nextIds }) => {
    setApplyToAllStores(allSelected);
    setStoreIds(nextIds);
  };

  const validate = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Challenge name is required";
    if (!selectedTemplate) newErrors.template = "Select an event type";
    if (maxTriggerCount === "" || isNaN(Number(maxTriggerCount))) {
      newErrors.maxTriggerCount = "Enter a numeric value";
    }
    if (!validityStart) newErrors.validityStart = "Start date is required";
    if (!validityEnd) newErrors.validityEnd = "End date is required";
    if (validityStart && validityEnd && new Date(validityStart) > new Date(validityEnd)) {
      newErrors.validityEnd = "End date must be after start date";
    }

    if (selectedTemplate) {
      conditionGroups.forEach((group, gIdx) => {
        group.forEach((inst, iIdx) => {
          const schema = (selectedTemplate.condition_schema || []).find((c) => c.field === inst.field);
          const label = schema?.label || inst.field;
          if (inst.value === "" || inst.value === undefined || (Array.isArray(inst.value) && inst.value.length === 0)) {
            newErrors[`condition_${gIdx}_${iIdx}`] = `${label} is required`;
          } else if (inst.operator === "BETWEEN") {
            const [from, to] = String(inst.value).split(",");
            if (!from || !to) {
              newErrors[`condition_${gIdx}_${iIdx}`] = `${label}: set both a start and an end time`;
            } else if (from >= to) {
              // HH:mm strings compare correctly; windows crossing midnight are not supported
              newErrors[`condition_${gIdx}_${iIdx}`] = `${label}: the start time must be before the end time`;
            }
          }
        });
      });

      const selectedRewardTypes = (selectedTemplate.supported_reward_types || []).filter((type) => rewardState[type]);
      if (selectedRewardTypes.length === 0) {
        newErrors.reward_none = "Select at least one reward";
      }
      selectedRewardTypes.forEach((type) => {
        const title = REWARD_CARD_COPY[type]?.title || type;
        (selectedTemplate.reward_config?.[type]?.fields || []).forEach((f) => {
          const val = rewardState[type][f.field];
          if (f.required && (val === "" || val === undefined || val === null)) {
            newErrors[`reward_${type}_${f.field}`] = `${title}: ${f.label} is required`;
          } else if (f.field === "multiplier" && !(Number(val) > 1)) {
            newErrors[`reward_${type}_${f.field}`] = `${title}: ${f.label} must be greater than 1`;
          }
        });
      });

      if (selectedTemplate.store_scope === "STORE_LEVEL" && !applyToAllStores && storeIds.length === 0) {
        newErrors.stores = "Select at least one store";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const buildPayload = () => {
    const conditions = [];
    conditionGroups.forEach((group, gIdx) => {
      group.forEach((inst, iIdx) => {
        conditions.push({
          field_name: inst.field,
          operator: inst.operator,
          value: Array.isArray(inst.value) ? inst.value.join(",") : String(inst.value),
          logical_group: gIdx,
          logical_operator: "AND",
          sort_order: iIdx + 1,
        });
      });
    });

    // One reward entry per selected card, in the template's supported_reward_types order
    const rewards = (selectedTemplate?.supported_reward_types || [])
      .filter((type) => rewardState[type])
      .map((type, idx) => ({
        reward_type: type,
        reward_value: String(buildRewardValue(type, rewardState[type])),
        reward_metadata: JSON.stringify(buildRewardMetadata(type, rewardState[type])),
        sort_order: idx + 1,
      }));

    const storeLevel = selectedTemplate?.store_scope === "STORE_LEVEL";
    const effectiveApplyToAll = storeLevel ? applyToAllStores : true;

    const payload = {
      event_type_template_id: selectedTemplate?.id,
      name,
      description,
      max_trigger_count: Number(maxTriggerCount),
      apply_to_all_stores: effectiveApplyToAll,
      validity_start: toIsoLocal(validityStart),
      validity_end: toIsoLocal(validityEnd),
      conditions,
      rewards,
    };

    if (!effectiveApplyToAll) {
      payload.store_ids = storeIds;
    }

    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = buildPayload();

    console.log("Challenge definition payload:", JSON.stringify(payload, null, 2));

    setSubmitting(true);
    setSubmitError(null);
    setConflictMessages([]);
    setSubmitSuccess(false);

    try {
      const response = await fetch(API_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getTestAuthHeaders(authToken),
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error(
          normalizeToken(authToken)
            ? `Authentication failed (HTTP ${response.status}): the auth token is invalid or expired. Paste a fresh token from Postman.`
            : `Authentication failed (HTTP ${response.status}): no auth token. Paste a token from Postman in the Auth token field.`
        );
      }

      if (response.status === 409) {
        // The challenge overlaps active challenges of the same event type. errors[0] is the
        // summary; each later entry describes one overlapped challenge.
        const body = await response.json().catch(() => null);
        const [summary, ...details] = (body?.errors || []).map((e) => e?.message).filter(Boolean);
        setConflictMessages(details);
        throw new Error(summary || "This challenge overlaps an active challenge.");
      }

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        let detail = text;
        try {
          detail = errorMessageOf(JSON.parse(text)) || text;
        } catch {
          // not JSON; show the raw text
        }
        throw new Error(`Request failed with status ${response.status}${detail ? `: ${detail}` : ""}`);
      }

      const data = await response.json().catch(() => null);
      console.log("Challenge definition response:", data);

      setSubmitSuccess(true);
      onSubmit?.(payload, data);
    } catch (err) {
      console.error("Failed to save challenge:", err);
      setSubmitError(err.message || "Failed to save challenge");
    } finally {
      setSubmitting(false);
    }
  };

  if (!templates.length) {
    // Keep the token field visible: loading templates may itself need the token
    return (
      <div className="ccf-form">
        <TestAuthTokenField value={authToken} onChange={handleAuthTokenChange} />
        <div className="ccf-empty-state">No event templates available.</div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="ccf-form">
      <TestAuthTokenField value={authToken} onChange={handleAuthTokenChange} />

      {/* Challenge name */}
      <div className="ccf-field">
        <label className="ccf-field__label">Challenge name</label>
        <input
          type="text"
          className="ccf-input ccf-input--full"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Summer signup bonus"
        />
        {errors.name && <p className="ccf-error-text">{errors.name}</p>}
      </div>

      {/* Description */}
      <div className="ccf-field">
        <label className="ccf-field__label">Description</label>
        <textarea
          className="ccf-textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Shown to merchants when reviewing this challenge"
          rows={2}
        />
      </div>

      {/* Event type selector */}
      <div className="ccf-field">
        <label className="ccf-field__label">Event type</label>
        <select className="ccf-select ccf-select--full" value={selectedTemplateId} onChange={(e) => handleTemplateChange(e.target.value)}>
          {templates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        {selectedTemplate?.description && <p className="ccf-help-text">{selectedTemplate.description}</p>}
      </div>

      {/* Trigger limits & validity window */}
      <div className="ccf-grid ccf-grid--responsive">
        <div className="ccf-field">
          <label className="ccf-field__label">Max trigger count</label>
          <input
            type="text"
            inputMode="numeric"
            className="ccf-input ccf-input--full"
            value={maxTriggerCount}
            onChange={(e) => setMaxTriggerCount(e.target.value.replace(/[^0-9]/g, ""))}
            placeholder="e.g. 1"
          />
          {errors.maxTriggerCount && <p className="ccf-error-text">{errors.maxTriggerCount}</p>}
        </div>

        <div className="ccf-field">
          <label className="ccf-field__label">Validity start</label>
          <input
            type="datetime-local"
            className="ccf-input ccf-input--full"
            value={validityStart}
            onChange={(e) => setValidityStart(e.target.value)}
          />
          {errors.validityStart && <p className="ccf-error-text">{errors.validityStart}</p>}
        </div>

        <div className="ccf-field">
          <label className="ccf-field__label">Validity end</label>
          <input
            type="datetime-local"
            className="ccf-input ccf-input--full"
            value={validityEnd}
            onChange={(e) => setValidityEnd(e.target.value)}
          />
          {errors.validityEnd && <p className="ccf-error-text">{errors.validityEnd}</p>}
        </div>
      </div>

      {selectedTemplate && (
        <>
          {/* Fixed conditions */}
          {selectedTemplate.fixed_conditions?.length > 0 && (
            <div className="ccf-section">
              <label className="ccf-field__label">Built-in conditions</label>
              <div className="ccf-fixed-condition-list">
                {selectedTemplate.fixed_conditions.map((c, i) => (
                  <FixedConditionBadge key={i} condition={c} />
                ))}
              </div>
            </div>
          )}

          {/* Configurable conditions */}
          {selectedTemplate.condition_schema?.length > 0 && (
            <div className="ccf-section">
              <label className="ccf-field__label ccf-field__label--tight">Conditions</label>
              <p className="ccf-help-text ccf-help-text--tight">
                Conditions within a group are combined with AND. Separate groups are combined with OR.
              </p>
              <div>
                {conditionGroups.map((group, gIdx) => (
                  <ConditionGroup
                    key={gIdx}
                    group={group}
                    groupIndex={gIdx}
                    conditionSchema={selectedTemplate.condition_schema}
                    schemaByField={schemaByField}
                    fieldOptionsMap={fieldOptionsMap}
                    requiredFields={requiredFields}
                    onChangeInstance={handleConditionInstanceChange}
                    onRemoveInstance={handleRemoveConditionInstance}
                    onAddInstance={handleAddConditionInstance}
                    onRemoveGroup={() => handleRemoveConditionGroup(gIdx)}
                    showGroupLabel={conditionGroups.length > 1 && gIdx > 0}
                    canRemoveGroup={conditionGroups.length > 1}
                  />
                ))}
              </div>
              <button type="button" onClick={handleAddConditionGroup} className="ccf-secondary-button">
                <i className="ti ti-plus" aria-hidden="true" />
                Add OR group
              </button>
              {Object.entries(errors)
                .filter(([k]) => k.startsWith("condition_"))
                .map(([k, v]) => (
                  <p key={k} className="ccf-error-text ccf-error-text--block">
                    {v}
                  </p>
                ))}
            </div>
          )}

          {/* Store scope */}
          <div className="ccf-section">
            <label className="ccf-field__label">Applicable stores</label>
            <label className={`ccf-checkbox-label ${selectedTemplate.store_scope === "MERCHANT_ONLY" ? "ccf-checkbox-label--disabled" : ""}`}>
              <input
                type="checkbox"
                className="ccf-checkbox"
                checked={applyToAllStores}
                disabled={selectedTemplate.store_scope === "MERCHANT_ONLY"}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setApplyToAllStores(checked);
                  if (checked) setStoreIds([]);
                }}
              />
              <span className="ccf-checkbox-text">Apply to all stores</span>
            </label>

            {selectedTemplate.store_scope === "STORE_LEVEL" && (
              <>
                <StoreMultiSelect stores={stores} selectedIds={storeIds} allSelected={applyToAllStores} onChange={handleStoreSelectionChange} />
                {errors.stores && <p className="ccf-error-text ccf-error-text--block">{errors.stores}</p>}
              </>
            )}
          </div>

          {/* Reward configuration */}
          <div className="ccf-section ccf-section--last">
            <label className="ccf-field__label">Rewards</label>
            <RewardSection template={selectedTemplate} rewardState={rewardState} onChange={setRewardState} discountOptions={discountOptions} />
            {Object.entries(errors)
              .filter(([k]) => k.startsWith("reward_"))
              .map(([k, v]) => (
                <p key={k} className="ccf-error-text ccf-error-text--block">
                  {v}
                </p>
              ))}
          </div>
        </>
      )}

      {/* Submission status */}
      {submitError && <p className="ccf-status ccf-status--error">{submitError}</p>}
      {conflictMessages.length > 0 && <OverlapConflictList messages={conflictMessages} />}
      {submitSuccess && <p className="ccf-status ccf-status--success">Challenge saved successfully.</p>}

      {/* Actions */}
      <div className="ccf-actions">
        <button type="submit" disabled={submitting} className="ccf-primary-button">
          <i className="ti ti-check" aria-hidden="true" />
          {submitting ? "Saving..." : "Save challenge"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={submitting} className="ccf-secondary-button">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
