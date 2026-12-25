/* Tabela de despesas com conversão pela cotação do momento do cadastro, edição, exclusão e "Desfazer" */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { deleteExpense, editExpense, restoreExpense } from '../../actions';
import { convertedBRL, rateDate, rateOf, RATE_PLACES, numberBR, valueBR } from '../../utils/money';
import { nextId } from '../../reducers/wallet';
import './index.css';

/* Tempo do aviso "Despesa excluída"; pausa com o foco ou o mouse nele (WCAG 2.2.1) */
export const UNDO_MS = 10000;

/* Texto do aviso. Depois de uma exclusão: o que saiu e, com mais de uma, quantas dá para desfazer.
   Depois de um desfazer no meio da pilha: o que voltou e qual é a próxima */
function statusText(removed, returned, nameOf) {
  const last = removed[removed.length - 1];
  const restantes = removed.length;
  if (returned) {
    const mais = restantes === 1 ? `mais 1: ${nameOf(last)}` : `mais ${restantes}; a próxima: ${nameOf(last)}`;
    return `Despesa devolvida: ${nameOf(returned)}. Dá para desfazer ${mais}.`;
  }
  const contagem = restantes > 1 ? ` Dá para desfazer ${restantes} exclusões, da mais recente para a mais antiga.` : '';
  return `Despesa excluída: ${nameOf(last)}.${contagem}`;
}

function Table() {
  const expenses = useSelector((state) => state.wallet.expenses);
  const dispatch = useDispatch();
  /* Pilha das exclusões que ainda dá para desfazer (#42): "Desfazer" devolve a mais recente primeiro */
  const [removed, setRemoved] = useState([]);
  const last = removed[removed.length - 1];
  /* A que acabou de voltar, para o status dizer o que voltou no desfazer do meio (R19 do #52) */
  const [returned, setReturned] = useState(null);
  const nameOf = (expense) => expense.description || expense.value;
  const timer = useRef(null);
  const undoButton = useRef(null);

  const stopTimer = useCallback(() => clearTimeout(timer.current), []);
  const startTimer = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setRemoved([]), UNDO_MS);
  }, []);
  useEffect(() => stopTimer, [stopTimer]);

  /* Exclui na hora (o requisito pede exclusão imediata, sem diálogo) e oferece desfazer */
  const handleDelete = (expense) => {
    dispatch(deleteExpense(expense.id));
    setRemoved((pilha) => [...pilha, expense]);
    setReturned(null);
    startTimer();
  };

  /* O botão da linha some: o foco vai para "Desfazer", senão cairia no início da página.
     Enquanto houver exclusões na pilha, o foco fica em "Desfazer" para devolver a próxima */
  useEffect(() => {
    if (removed.length) undoButton.current?.focus();
  }, [removed]);

  /* Depois de desfazer a última da pilha, o foco volta ao "Excluir" da linha devolvida */
  const [restoredId, setRestoredId] = useState(null);
  useEffect(() => {
    if (restoredId === null) return;
    document.getElementById(`excluir-${restoredId}`)?.focus();
    setRestoredId(null);
  }, [restoredId, expenses]);

  /* Se uma despesa nova já usou o id (nextId = maior id + 1), a devolvida ganha um id novo */
  const handleUndo = () => {
    stopTimer();
    const id = expenses.some((e) => e.id === last.id) ? nextId(expenses) : last.id;
    dispatch(restoreExpense({ ...last, id }));
    if (removed.length === 1) setRestoredId(id);
    setRemoved(removed.slice(0, -1));
    setReturned(last);
  };

  /* Pausa o tempo só se o foco sair do aviso de verdade */
  const handleBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) startTimer();
  };

  /* Região sempre presente para o leitor de tela anunciar a mudança (WCAG 4.1.3) */
  const notice = (
    <div
      className="undo-notice"
      role="status"
      onMouseEnter={ stopTimer }
      onMouseLeave={ (event) => removed.length > 0 && !event.currentTarget.contains(document.activeElement) && startTimer() }
      onFocus={ stopTimer }
      onBlur={ handleBlur }
    >
      {last && (
        <>
          <span>{statusText(removed, returned, nameOf)}</span>
          <button type="button" ref={ undoButton } className="secondary" onClick={ handleUndo }>
            Desfazer
          </button>
        </>
      )}
    </div>
  );

  if (!expenses.length) {
    return (
      <>
        {notice}
        <p className="table-empty">Nenhuma despesa cadastrada ainda. Use o formulário acima.</p>
      </>
    );
  }

  return (
    <>
      {notice}
      <div className="table-container">
        <table className="wallet-table">
          <caption className="sr-only">Despesas cadastradas</caption>
          <thead>
            <tr>
              <th scope="col">Descrição</th>
              <th scope="col">Tag</th>
              <th scope="col">Método de pagamento</th>
              <th scope="col">Valor</th>
              <th scope="col">Moeda</th>
              <th scope="col">Câmbio utilizado</th>
              <th scope="col">Data da cotação</th>
              <th scope="col">Valor convertido</th>
              <th scope="col">Moeda de conversão</th>
              <th scope="col">Editar/Excluir</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => {
              const { id, value, description, currency, method, tag, exchangeRates } = expense;
              const name = exchangeRates?.[currency]?.name;
              return (
                <tr key={ id }>
                  <td>{description}</td>
                  <td>{tag}</td>
                  <td>{method}</td>
                  <td>{valueBR(value)}</td>
                  <td>{name ? name.split('/')[0] : currency}</td>
                  <td>{numberBR(rateOf(expense), RATE_PLACES)}</td>
                  <td>{rateDate(expense)}</td>
                  <td>{numberBR(convertedBRL(expense))}</td>
                  <td>Real</td>
                  <td>
                    <button type="button" id={ `editar-${id}` } data-testid="edit-btn" onClick={ () => dispatch(editExpense(id)) } aria-label={ `Editar despesa ${description || value}` }>
                      Editar
                    </button>
                    <button type="button" id={ `excluir-${id}` } data-testid="delete-btn" className="danger" onClick={ () => handleDelete(expense) } aria-label={ `Excluir despesa ${description || value}` }>
                      Excluir
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default Table;
/* Fim de Table/index.js */
