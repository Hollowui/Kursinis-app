import { TransactionForm } from '../components/TransactionForm.jsx'
import { TransactionList } from '../components/TransactionList.jsx'

export function TransactionsPage(props) {
  return (
    <div>
      <h2>Operacijos</h2>
      <p>Kurkite, redaguokite, filtruokite ir trinkite operacijas.</p>

      <TransactionForm
        canEdit={props.canEdit}
        form={props.form}
        editingTransactionId={props.editingTransactionId}
        changeForm={props.changeForm}
        submitTransaction={props.submitTransaction}
        cancelEditing={props.cancelEditing}
      />

      <TransactionList
        filteredCount={props.filteredCount}
        pageData={props.pageData}
        previousPage={props.previousPage}
        nextPage={props.nextPage}
        fromDate={props.fromDate}
        toDate={props.toDate}
        changeFromDate={props.changeFromDate}
        changeToDate={props.changeToDate}
        clearFilters={props.clearFilters}
        visibleTransactions={props.visibleTransactions}
        transactionCount={props.transactionCount}
        canEdit={props.canEdit}
        selectedIds={props.selectedIds}
        allVisibleSelected={props.allVisibleSelected}
        typeFilter={props.typeFilter}
        categoryFilter={props.categoryFilter}
        changeTypeFilter={props.changeTypeFilter}
        changeCategoryFilter={props.changeCategoryFilter}
        toggleTransactionSelection={props.toggleTransactionSelection}
        toggleAllVisibleTransactions={props.toggleAllVisibleTransactions}
        startEditingTransaction={props.startEditingTransaction}
        removeTransaction={props.removeTransaction}
        removeSelectedTransactions={props.removeSelectedTransactions}
      />
    </div>
  )
}
