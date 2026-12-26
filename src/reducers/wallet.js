/* Reducer da carteira: moedas, despesas, modo de edição e os erros da lista e da despesa */
import {
  SAVE_EMAIL, GET_CURRENCIES_SUCCESS, CURRENCIES_FAILED, EXPENSE_FAILED, ADD_EXPENSE, DELETE_EXPENSE, RESTORE_EXPENSE, EDIT_EXPENSE, CANCEL_EDIT, SAVE_EDITED_EXPENSE,
  OPEN_EXAMPLE, LEAVE_EXAMPLE,
} from '../actions';

const INITIAL_STATE = {
  currencies: [],
  expenses: [],
  editor: false,
  idToEdit: 0,
};

/* Próximo id: maior id + 1 (antes usava o tamanho da lista e repetia id depois de excluir) */
export const nextId = (expenses) => expenses.reduce((max, e) => Math.max(max, e.id + 1), 0);

const wallet = (state = INITIAL_STATE, action) => {
  switch (action.type) {
  /* Dois erros separados: a lista de moedas que chega tarde não apaga o aviso de que a despesa não foi salva */
  case GET_CURRENCIES_SUCCESS:
    return { ...state, currencies: action.currencies, currenciesError: undefined };
  case CURRENCIES_FAILED:
    return { ...state, currenciesError: action.message };
  case EXPENSE_FAILED:
    return { ...state, expenseError: action.message };
  /* O aviso sai quando a pessoa segue adiante: registra, salva uma edição, abre ou deixa o exemplo ou entra de novo */
  case SAVE_EMAIL:
    return { ...state, expenseError: undefined };
  case ADD_EXPENSE:
    return { ...state, expenseError: undefined, expenses: [...state.expenses, { id: nextId(state.expenses), ...action.payload }] };
  case DELETE_EXPENSE:
    return {
      ...state,
      expenses: state.expenses.filter((e) => e.id !== action.id),
      editor: state.editor && state.idToEdit !== action.id,
    };
  case RESTORE_EXPENSE:
    /* Ignora se o id já voltou (clique duplo); senão devolve na posição pelo id.
       Avisa no console: fora do clique duplo, um id repetido é erro e a despesa não voltaria (R19 do #52) */
    if (state.expenses.some((e) => e.id === action.expense.id)) {
      console.warn(`RESTORE_EXPENSE ignorado: o id ${action.expense.id} já está na lista.`);
      return state;
    }
    return { ...state, expenses: [...state.expenses, action.expense].sort((a, b) => a.id - b.id) };
  case EDIT_EXPENSE:
    return { ...state, editor: true, idToEdit: action.id };
  case CANCEL_EDIT:
    return { ...state, editor: false };
  case SAVE_EDITED_EXPENSE:
    return {
      ...state,
      editor: false,
      expenseError: undefined,
      expenses: state.expenses.map((e) => (e.id === state.idToEdit ? { ...e, ...action.payload } : e)),
    };
  case OPEN_EXAMPLE:
  case LEAVE_EXAMPLE:
    return { ...state, editor: false, idToEdit: 0, expenseError: undefined, expenses: action.expenses };
  default:
    return state;
  }
};

export default wallet;
/* Fim de reducers/wallet.js */
