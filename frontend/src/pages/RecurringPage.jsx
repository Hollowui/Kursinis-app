import { RecurringRuleForm } from '../components/RecurringRuleForm.jsx'
import { RecurringRules } from '../components/RecurringRules.jsx'

export function RecurringPage(props) {
  return (
    <div>
      <h2>Periodinės operacijos</h2>
      <p>Valdykite reguliariai pasikartojančias pajamas ir išlaidas.</p>

      <RecurringRuleForm
        canEdit={props.canEdit}
        form={props.form}
        allowedFrequencies={props.allowedFrequencies}
        changeForm={props.changeForm}
        submitRule={props.submitRule}
      />

      <RecurringRules
        rules={props.rules}
        canEdit={props.canEdit}
        throughDate={props.throughDate}
        changeThroughDate={props.changeThroughDate}
        generateTransactions={props.generateTransactions}
        removeRuleTransactions={props.removeRuleTransactions}
        removeRule={props.removeRule}
      />
    </div>
  )
}
