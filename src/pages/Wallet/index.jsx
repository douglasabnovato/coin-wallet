/* Página da carteira: carrega as moedas e monta cabeçalho, formulário, resumo por categoria e tabela */
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Header from '../../components/Header';
import WalletForm from '../../components/WalletForm';
import Table from '../../components/Table';
import Summary from '../../components/Summary';
import { fetchCurrencies } from '../../actions';
import './index.css';

function Wallet() {
  const dispatch = useDispatch();
  const isExample = useSelector((state) => state.user.example);

  useEffect(() => {
    dispatch(fetchCurrencies());
  }, [dispatch]);

  return (
    <div className="wallet-page">
      <Header />
      <main className="wallet-main">
        {isExample && (
          <p className="example-note">
            Você está na carteira de exemplo: as despesas são inventadas, e o que mudar aqui não fica salvo.
            {' '}
            <Link to="/">Abrir a minha carteira</Link>
          </p>
        )}
        <h2 className="sr-only">Nova despesa</h2>
        <WalletForm />
        <Summary />
        <Table />
      </main>
    </div>
  );
}

export default Wallet;
/* Fim de Wallet/index.js */
