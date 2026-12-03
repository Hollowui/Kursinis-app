import { useEffect, useState } from 'react'
import './App.css'
import {
  apiRequest,
  clearSession,
  readSession,
  saveSession,
} from './api.js'
import { AppHeader } from './components/AppHeader.jsx'
import { AuthPage } from './components/AuthPage.jsx'
import { Navigation } from './components/Navigation.jsx'
import { StatusMessages } from './components/StatusMessages.jsx'
import { BudgetsPage } from './pages/BudgetsPage.jsx'
import { DashboardPage } from './pages/DashboardPage.jsx'
import { RecurringPage } from './pages/RecurringPage.jsx'
import { ReportsPage } from './pages/ReportsPage.jsx'
import { SettingsPage } from './pages/SettingsPage.jsx'
import { TransactionsPage } from './pages/TransactionsPage.jsx'
import { getToday } from './utils/finance.js'
import {
  filterTransactions,
  getCategorySuggestions,
  getTransactionPage,
} from './utils/transactions.js'

const initialRecurringForm = {
  type: 'expense',
  amount: '19.99',
  category: 'Prenumeratos',
  description: 'Mėnesinė prenumerata',
  frequency: 'monthly',
  startDate: getToday(),
  endDate: '',
}

const initialLoginForm = {
  email: 'admin-a@budget.local',
  password: '',
}

const initialRegistrationForm = {
  organizationName: '',
  email: '',
  password: '',
  passwordConfirmation: '',
}

const initialClientSettings = {
  allowedRecurringFrequencies: [],
}

const initialBudgetForm = {
  category: '',
  limit: '',
}

const initialUserForm = {
  email: '',
  password: '',
  role: 'member',
}

function getCurrentMonth() {
  return getToday().slice(0, 7)
}

function createEmptyTransactionForm() {
  return {
    type: 'expense',
    amount: '',
    category: '',
    description: '',
    date: getToday(),
  }
}

function App() {
  const [session, setSession] = useState(readSession)
  const [authMode, setAuthMode] = useState('login')
  const [loginForm, setLoginForm] = useState(initialLoginForm)
  const [registrationForm, setRegistrationForm] = useState(
    initialRegistrationForm,
  )
  const [authError, setAuthError] = useState('')
  const [rules, setRules] = useState([])
  const [transactions, setTransactions] = useState([])
  const [clientSettings, setClientSettings] = useState(
    initialClientSettings,
  )
  const [recurringForm, setRecurringForm] = useState(initialRecurringForm)
  const [transactionForm, setTransactionForm] = useState(
    createEmptyTransactionForm(),
  )
  const [throughDate, setThroughDate] = useState(getToday)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [editingTransactionId, setEditingTransactionId] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [transactionPage, setTransactionPage] = useState(1)
  const [selectedTransactionIds, setSelectedTransactionIds] = useState([])
  const [activePage, setActivePage] = useState('dashboard')
  const [budgets, setBudgets] = useState([])
  const [budgetMonth, setBudgetMonth] = useState(getCurrentMonth())
  const [budgetForm, setBudgetForm] = useState(initialBudgetForm)
  const [editingBudgetId, setEditingBudgetId] = useState('')
  const [reportMonth, setReportMonth] = useState(getCurrentMonth())
  const [report, setReport] = useState(null)
  const [users, setUsers] = useState([])
  const [userForm, setUserForm] = useState(initialUserForm)

  useEffect(function loadSelectedClientData() {
    if (!session) {
      return
    }

    Promise.all([
      apiRequest('/api/recurring-rules'),
      apiRequest('/api/transactions'),
      apiRequest('/api/client/settings'),
    ])
      .then(function saveClientData(responses) {
        const rulesData = responses[0]
        const transactionsData = responses[1]
        const settingsData = responses[2]

        setRules(rulesData.recurringRules)
        setTransactions(transactionsData.transactions)
        setClientSettings(settingsData.settings)

        setRecurringForm(function updateFrequency(currentForm) {
          if (
            settingsData.settings.allowedRecurringFrequencies.includes(
              currentForm.frequency,
            )
          ) {
            return currentForm
          }

          return {
            ...currentForm,
            frequency:
              settingsData.settings.allowedRecurringFrequencies[0],
          }
        })

        setError('')
      })
      .catch(function showError(requestError) {
        setError(requestError.message)
      })
  }, [session])

  useEffect(function loadBudgetsPage() {
    if (!session || activePage !== 'budgets') {
      return
    }

    let cancelled = false

    apiRequest('/api/budgets?month=' + budgetMonth)
      .then(function saveBudgets(result) {
        if (cancelled) {
          return
        }
        setBudgets(result.budgets)
        setError('')
      })
      .catch(function showBudgetError(requestError) {
        if (!cancelled) {
          setError(requestError.message)
        }
      })

    return function stopPreviousRequest() {
      cancelled = true
    }
  }, [session, activePage, budgetMonth])

  useEffect(function loadReportsPage() {
    if (!session || activePage !== 'reports') {
      return
    }

    apiRequest('/api/reports/monthly?month=' + reportMonth)
      .then(function saveReport(result) {
        setReport(result.report)
        setError('')
      })
      .catch(function showReportError(requestError) {
        setError(requestError.message)
      })
  }, [session, activePage, reportMonth])

  useEffect(function loadUsersPage() {
    if (
      !session ||
      session.user.role !== 'admin' ||
      activePage !== 'settings'
    ) {
      return
    }

    apiRequest('/api/users')
      .then(function saveUsers(result) {
        setUsers(result.users)
        setError('')
      })
      .catch(function showUsersError(requestError) {
        setError(requestError.message)
      })
  }, [session, activePage])

  function changePage(event) {
    setActivePage(event.currentTarget.dataset.page)
    setMessage('')
    setError('')
  }

  function changeLoginForm(event) {
    const fieldName = event.target.name
    const fieldValue = event.target.value

    setLoginForm(function updateLoginForm(currentForm) {
      return {
        ...currentForm,
        [fieldName]: fieldValue,
      }
    })
  }

  function changeRegistrationForm(event) {
    const fieldName = event.target.name
    const fieldValue = event.target.value

    setRegistrationForm(function updateRegistrationForm(currentForm) {
      return {
        ...currentForm,
        [fieldName]: fieldValue,
      }
    })
  }

  function changeAuthMode(event) {
    setAuthMode(event.currentTarget.dataset.authMode)
    setAuthError('')
  }

  async function submitLogin(event) {
    event.preventDefault()
    setAuthError('')

    try {
      const result = await apiRequest('/api/auth/login', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify(loginForm),
      })

      saveSession(result)
      setSession(result)
      setLoginForm(initialLoginForm)
    } catch (requestError) {
      setAuthError(requestError.message)
    }
  }

  async function submitRegistration(event) {
    event.preventDefault()
    setAuthError('')

    if (
      registrationForm.password !==
      registrationForm.passwordConfirmation
    ) {
      setAuthError('Pakartotas slaptažodis nesutampa')
      return
    }

    try {
      const result = await apiRequest('/api/auth/register', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          organizationName: registrationForm.organizationName,
          email: registrationForm.email,
          password: registrationForm.password,
        }),
      })

      saveSession(result)
      setSession(result)
      setRegistrationForm(initialRegistrationForm)
    } catch (requestError) {
      setAuthError(requestError.message)
    }
  }

  function logout() {
    clearSession()
    setSession(null)
    setRules([])
    setTransactions([])
    setClientSettings(initialClientSettings)
    setSelectedTransactionIds([])
    setEditingTransactionId('')
    setTransactionForm(createEmptyTransactionForm())
    setTypeFilter('all')
    setCategoryFilter('')
    setFromDate('')
    setToDate('')
    setTransactionPage(1)
    setEditingBudgetId('')
    setBudgetForm(initialBudgetForm)
    setActivePage('dashboard')
    setBudgets([])
    setReport(null)
    setUsers([])
    setMessage('')
    setError('')
  }

  function changeRecurringForm(event) {
    const fieldName = event.target.name
    const fieldValue = event.target.value

    setRecurringForm(function updateCurrentForm(currentForm) {
      return {
        ...currentForm,
        [fieldName]: fieldValue,
      }
    })
  }

  function changeTransactionForm(event) {
    const fieldName = event.target.name
    const fieldValue = event.target.value

    setTransactionForm(function updateCurrentForm(currentForm) {
      return {
        ...currentForm,
        [fieldName]: fieldValue,
      }
    })
  }

  function changeThroughDate(event) {
    setThroughDate(event.target.value)
  }

  function changeTypeFilter(event) {
    setTypeFilter(event.target.value)
    resetTransactionSelection()
  }

  function changeCategoryFilter(event) {
    setCategoryFilter(event.target.value)
    resetTransactionSelection()
  }

  function resetTransactionSelection() {
    setTransactionPage(1)
    setSelectedTransactionIds([])
  }

  function changeFromDate(event) {
    setFromDate(event.target.value)
    resetTransactionSelection()
  }

  function changeToDate(event) {
    setToDate(event.target.value)
    resetTransactionSelection()
  }

  function clearTransactionFilters() {
    setTypeFilter('all')
    setCategoryFilter('')
    setFromDate('')
    setToDate('')
    resetTransactionSelection()
  }

  function previousTransactionPage() {
    setTransactionPage(Math.max(1, transactionPageData.page - 1))
  }

  function nextTransactionPage() {
    setTransactionPage(Math.min(
      transactionPageData.pageCount,
      transactionPageData.page + 1,
    ))
  }

  function changeBudgetMonth(event) {
    setBudgetMonth(event.target.value)
    setBudgetForm(initialBudgetForm)
    setEditingBudgetId('')
    setMessage('')
    setError('')
  }

  function startEditingBudget(event) {
    const budgetId = event.currentTarget.dataset.budgetId
    const budget = budgets.find(function findBudget(item) {
      return item.id === budgetId && item.month === budgetMonth
    })

    if (!budget) {
      return
    }

    setEditingBudgetId(budget.id)
    setBudgetForm({
      category: budget.category,
      limit: (budget.limitCents / 100).toFixed(2),
    })
    setMessage('Keičiamas kategorijos „' + budget.category + '“ limitas.')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelEditingBudget() {
    setEditingBudgetId('')
    setBudgetForm(initialBudgetForm)
    setMessage('')
  }

  function changeBudgetForm(event) {
    const fieldName = event.target.name
    const fieldValue = event.target.value

    setBudgetForm(function updateBudgetForm(currentForm) {
      return {
        ...currentForm,
        [fieldName]: fieldValue,
      }
    })
  }

  async function reloadBudgets() {
    const result = await apiRequest(
      '/api/budgets?month=' + budgetMonth,
    )
    setBudgets(result.budgets)
  }

  async function submitBudget(event) {
    event.preventDefault()
    setMessage('')
    setError('')

    try {
      await apiRequest('/api/budgets', {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          month: budgetMonth,
          category: budgetForm.category,
          limitCents: Math.round(Number(budgetForm.limit) * 100),
        }),
      })

      await reloadBudgets()
      setBudgetForm(initialBudgetForm)
      setEditingBudgetId('')
      setMessage('Biudžetas išsaugotas.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function removeBudget(event) {
    const budgetId = event.currentTarget.dataset.budgetId
    const confirmed = window.confirm(
      'Ar tikrai norite ištrinti šį biudžetą?',
    )

    if (!confirmed) {
      return
    }

    try {
      await apiRequest('/api/budgets/' + budgetId, {
        method: 'DELETE',
      })
      await reloadBudgets()
      if (editingBudgetId === budgetId) {
        cancelEditingBudget()
      }
      setMessage('Biudžetas ištrintas.')
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function changeReportMonth(event) {
    setReport(null)
    setReportMonth(event.target.value)
  }

  function changeUserForm(event) {
    const fieldName = event.target.name
    const fieldValue = event.target.value

    setUserForm(function updateUserForm(currentForm) {
      return {
        ...currentForm,
        [fieldName]: fieldValue,
      }
    })
  }

  async function submitUser(event) {
    event.preventDefault()
    setMessage('')
    setError('')

    try {
      const result = await apiRequest('/api/users', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify(userForm),
      })

      setUsers(function addUser(currentUsers) {
        return currentUsers.concat(result.user)
      })
      setUserForm(initialUserForm)
      setMessage('Vartotojas sukurtas.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function replaceUser(updatedUser) {
    setUsers(function updateUsers(currentUsers) {
      return currentUsers.map(function updateUser(user) {
        if (user.id === updatedUser.id) {
          return updatedUser
        }

        return user
      })
    })
  }

  async function changeUserRole(event) {
    const userId = event.currentTarget.dataset.userId
    const role = event.target.value
    setMessage('')
    setError('')

    try {
      const result = await apiRequest('/api/users/' + userId, {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({ role: role }),
      })

      replaceUser(result.user)
      setMessage('Vartotojo rolė pakeista.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function toggleUserActive(event) {
    const userId = event.currentTarget.dataset.userId
    const isActive = event.currentTarget.dataset.userActive === 'true'
    setMessage('')
    setError('')

    try {
      const result = await apiRequest('/api/users/' + userId, {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({ active: !isActive }),
      })

      replaceUser(result.user)
      setMessage('Vartotojo būsena pakeista.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function reloadClientData() {
    const responses = await Promise.all([
      apiRequest('/api/recurring-rules'),
      apiRequest('/api/transactions'),
    ])

    const rulesData = responses[0]
    const transactionsData = responses[1]

    setRules(rulesData.recurringRules)
    setTransactions(transactionsData.transactions)
  }

  async function submitTransaction(event) {
    event.preventDefault()
    setMessage('')
    setError('')

    const amountCents = Math.round(
      Number(transactionForm.amount) * 100,
    )

    const requestBody = {
      type: transactionForm.type,
      amountCents: amountCents,
      category: transactionForm.category,
      description: transactionForm.description,
      date: transactionForm.date,
    }

    let requestPath = '/api/transactions'
    let requestMethod = 'POST'

    if (editingTransactionId) {
      requestPath += '/' + editingTransactionId
      requestMethod = 'PATCH'
    }

    try {
      await apiRequest(requestPath, {
        method: requestMethod,
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      await reloadClientData()
      setTransactionForm(createEmptyTransactionForm())
      setEditingTransactionId('')

      if (requestMethod === 'POST') {
        setMessage('Operacija sėkmingai sukurta.')
      } else {
        setMessage('Operacija sėkmingai atnaujinta.')
      }
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function startEditingTransaction(event) {
    const transactionId = event.currentTarget.dataset.transactionId
    const transaction = transactions.find(function findTransaction(item) {
      return item.id === transactionId
    })

    if (!transaction) {
      return
    }

    setEditingTransactionId(transaction.id)
    setTransactionForm({
      type: transaction.type,
      amount: (transaction.amountCents / 100).toFixed(2),
      category: transaction.category,
      description: transaction.description || '',
      date: transaction.date.slice(0, 10),
    })
    setMessage('Redaguojama pasirinkta operacija.')
    setError('')
    setActivePage('transactions')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelEditingTransaction() {
    setEditingTransactionId('')
    setTransactionForm(createEmptyTransactionForm())
    setMessage('')
  }

  async function removeTransaction(event) {
    const transactionId = event.currentTarget.dataset.transactionId
    const confirmed = window.confirm(
      'Ar tikrai norite ištrinti šią operaciją?',
    )

    if (!confirmed) {
      return
    }

    try {
      await apiRequest('/api/transactions/' + transactionId, {
        method: 'DELETE',
      })

      await reloadClientData()
      setSelectedTransactionIds(function removeDeletedId(currentIds) {
        return currentIds.filter(function keepId(currentId) {
          return currentId !== transactionId
        })
      })
      setMessage('Operacija ištrinta.')
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function toggleTransactionSelection(event) {
    const transactionId = event.currentTarget.dataset.transactionId

    setSelectedTransactionIds(function updateSelection(currentIds) {
      if (currentIds.includes(transactionId)) {
        return currentIds.filter(function removeId(currentId) {
          return currentId !== transactionId
        })
      }

      return currentIds.concat(transactionId)
    })
  }

  function toggleAllVisibleTransactions() {
    const visibleIds = transactionPageData.transactions.map(
      function getTransactionId(transaction) {
        return transaction.id
      },
    )
    const allVisibleSelected = visibleIds.length > 0 &&
      visibleIds.every(function checkSelected(transactionId) {
        return selectedTransactionIds.includes(transactionId)
      })

    setSelectedTransactionIds(function updateSelection(currentIds) {
      if (allVisibleSelected) {
        return currentIds.filter(function keepHiddenId(transactionId) {
          return !visibleIds.includes(transactionId)
        })
      }

      return Array.from(new Set(currentIds.concat(visibleIds)))
    })
  }

  async function removeSelectedTransactions() {
    const selectedCount = selectedTransactionIds.length
    const confirmed = window.confirm(
      'Ar tikrai norite ištrinti pažymėtas operacijas: ' +
      selectedCount + '?',
    )

    if (!confirmed) {
      return
    }

    try {
      const result = await apiRequest('/api/transactions/bulk', {
        method: 'DELETE',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          transactionIds: selectedTransactionIds,
        }),
      })

      await reloadClientData()
      setSelectedTransactionIds([])
      setMessage(
        'Ištrinta operacijų: ' + result.deletedCount + '.',
      )
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function removeRuleTransactions(event) {
    const ruleId = event.currentTarget.dataset.ruleId
    const confirmed = window.confirm(
      'Ar tikrai norite ištrinti visas šios taisyklės operacijas?',
    )

    if (!confirmed) {
      return
    }

    try {
      const result = await apiRequest(
        '/api/recurring-rules/' + ruleId + '/transactions',
        {
          method: 'DELETE',
        },
      )

      await reloadClientData()
      setSelectedTransactionIds([])
      setMessage(
        'Ištrinta taisyklės operacijų: ' + result.deletedCount + '.',
      )
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function removeRecurringRule(event) {
    const ruleId = event.currentTarget.dataset.ruleId
    const confirmed = window.confirm(
      'Ar tikrai norite pašalinti šią periodinę taisyklę? ' +
      'Jau sukurtos operacijos liks istorijoje.',
    )

    if (!confirmed) {
      return
    }

    try {
      await apiRequest('/api/recurring-rules/' + ruleId, {
        method: 'DELETE',
      })

      await reloadClientData()
      setMessage('Periodinė taisyklė pašalinta.')
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function submitRecurringRule(event) {
    event.preventDefault()
    setMessage('')
    setError('')

    const amountCents = Math.round(
      Number(recurringForm.amount) * 100,
    )

    const requestBody = {
      type: recurringForm.type,
      amountCents: amountCents,
      category: recurringForm.category,
      description: recurringForm.description,
      frequency: recurringForm.frequency,
      startDate: recurringForm.startDate,
      endDate: recurringForm.endDate || null,
    }

    try {
      await apiRequest('/api/recurring-rules', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      await reloadClientData()
      setMessage('Taisyklė sukurta. Pasirinkite datą ir paspauskite „Generuoti“, kad sukurtumėte operacijas.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function generateTransactions() {
    setMessage('')
    setError('')

    try {
      const result = await apiRequest(
        '/api/recurring-rules/generate',
        {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            throughDate: throughDate,
          }),
        },
      )

      await reloadClientData()

      const generatedCount = result.generatedTransactions.length
      const duplicateCount = result.skippedDuplicates
      const resultMessage =
        'Sukurta operacijų: ' + generatedCount + '. ' +
        'Praleista dublikatų: ' + duplicateCount + '.'

      setMessage(resultMessage)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function changeAllowedFrequency(event) {
    const frequency = event.target.value
    const checked = event.target.checked

    setClientSettings(function updateSettings(currentSettings) {
      const currentFrequencies =
        currentSettings.allowedRecurringFrequencies
      let updatedFrequencies

      if (checked) {
        updatedFrequencies = currentFrequencies.concat(frequency)
      } else {
        updatedFrequencies = currentFrequencies.filter(
          function keepFrequency(currentFrequency) {
            return currentFrequency !== frequency
          },
        )
      }

      return {
        allowedRecurringFrequencies: updatedFrequencies,
      }
    })
  }

  async function saveClientSettings() {
    setMessage('')
    setError('')

    try {
      const result = await apiRequest('/api/client/settings', {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify(clientSettings),
      })

      setClientSettings(result.settings)

      if (
        !result.settings.allowedRecurringFrequencies.includes(
          recurringForm.frequency,
        )
      ) {
        setRecurringForm(function updateFrequency(currentForm) {
          return {
            ...currentForm,
            frequency:
              result.settings.allowedRecurringFrequencies[0],
          }
        })
      }

      setMessage('Kliento nustatymai išsaugoti.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  if (!session) {
    return (
      <AuthPage
        authMode={authMode}
        loginForm={loginForm}
        registrationForm={registrationForm}
        authError={authError}
        changeAuthMode={changeAuthMode}
        changeLoginForm={changeLoginForm}
        changeRegistrationForm={changeRegistrationForm}
        submitLogin={submitLogin}
        submitRegistration={submitRegistration}
      />
    )
  }

  const isAdmin = session.user.role === 'admin'
  let canEdit = false

  if (session.user.role === 'admin' || session.user.role === 'member') {
    canEdit = true
  }

  const visibleTransactions = filterTransactions(transactions, {
    type: typeFilter,
    category: categoryFilter,
    fromDate: fromDate,
    toDate: toDate,
  })
  const transactionPageData = getTransactionPage(visibleTransactions, transactionPage)
  const categorySuggestions = getCategorySuggestions(transactions, rules, budgets)
  const monthlyBudgets = budgets.filter(function isSelectedMonth(budget) {
    return budget.month === budgetMonth
  })
  const allVisibleSelected = transactionPageData.transactions.length > 0 &&
    transactionPageData.transactions.every(function checkSelected(transaction) {
      return selectedTransactionIds.includes(transaction.id)
    })

  let permissionMessage = null

  if (!canEdit) {
    permissionMessage = (
      <p className="message info">
        Turite peržiūros rolę. Galite matyti duomenis, bet negalite jų
        keisti.
      </p>
    )
  }

  let pageContent = (
    <DashboardPage
      transactions={transactions}
    />
  )

  if (activePage === 'transactions') {
    pageContent = (
      <TransactionsPage
        canEdit={canEdit}
        form={transactionForm}
        editingTransactionId={editingTransactionId}
        changeForm={changeTransactionForm}
        submitTransaction={submitTransaction}
        cancelEditing={cancelEditingTransaction}
        visibleTransactions={transactionPageData.transactions}
        filteredCount={visibleTransactions.length}
        pageData={transactionPageData}
        previousPage={previousTransactionPage}
        nextPage={nextTransactionPage}
        fromDate={fromDate}
        toDate={toDate}
        changeFromDate={changeFromDate}
        changeToDate={changeToDate}
        clearFilters={clearTransactionFilters}
        transactionCount={transactions.length}
        selectedIds={selectedTransactionIds}
        allVisibleSelected={allVisibleSelected}
        typeFilter={typeFilter}
        categoryFilter={categoryFilter}
        changeTypeFilter={changeTypeFilter}
        changeCategoryFilter={changeCategoryFilter}
        toggleTransactionSelection={toggleTransactionSelection}
        toggleAllVisibleTransactions={toggleAllVisibleTransactions}
        startEditingTransaction={startEditingTransaction}
        removeTransaction={removeTransaction}
        removeSelectedTransactions={removeSelectedTransactions}
      />
    )
  } else if (activePage === 'budgets') {
    pageContent = (
      <BudgetsPage
        canEdit={canEdit}
        budgets={monthlyBudgets}
        month={budgetMonth}
        form={budgetForm}
        changeMonth={changeBudgetMonth}
        changeForm={changeBudgetForm}
        submitBudget={submitBudget}
        removeBudget={removeBudget}
        editingBudgetId={editingBudgetId}
        startEditingBudget={startEditingBudget}
        cancelEditingBudget={cancelEditingBudget}
      />
    )
  } else if (activePage === 'recurring') {
    pageContent = (
      <RecurringPage
        canEdit={canEdit}
        form={recurringForm}
        allowedFrequencies={
          clientSettings.allowedRecurringFrequencies
        }
        changeForm={changeRecurringForm}
        submitRule={submitRecurringRule}
        rules={rules}
        throughDate={throughDate}
        changeThroughDate={changeThroughDate}
        generateTransactions={generateTransactions}
        removeRuleTransactions={removeRuleTransactions}
        removeRule={removeRecurringRule}
      />
    )
  } else if (activePage === 'reports') {
    pageContent = (
      <ReportsPage
        month={reportMonth}
        report={report}
        changeMonth={changeReportMonth}
      />
    )
  } else if (activePage === 'settings') {
    pageContent = (
      <SettingsPage
        clientName={session.user.client.name}
        settings={clientSettings}
        isAdmin={isAdmin}
        changeFrequency={changeAllowedFrequency}
        saveSettings={saveClientSettings}
        users={users}
        userForm={userForm}
        changeUserForm={changeUserForm}
        submitUser={submitUser}
        changeUserRole={changeUserRole}
        toggleUserActive={toggleUserActive}
      />
    )
  }

  return (
    <main>
      <AppHeader session={session} logout={logout} />
      <datalist id="category-suggestions">
        {categorySuggestions.map(function renderCategory(category) {
          return <option key={category} value={category} />
        })}
      </datalist>
      <Navigation activePage={activePage} changePage={changePage} />
      <StatusMessages message={message} error={error} />
      {permissionMessage}
      {pageContent}
    </main>
  )
}
export default App
