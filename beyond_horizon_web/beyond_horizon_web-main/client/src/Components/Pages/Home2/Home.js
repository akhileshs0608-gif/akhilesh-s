import React from 'react';
import Header from '../../Layout/Header';
import './home.css'
import Section1 from './Section1';
import Section2 from './Section2';
import Section3 from './Section3';
import Section4 from './Section4';
import Section5 from './Section5';
import Section6 from './Section6';
import Section7 from './Section7';
import Section8 from './Section8';
import Section9 from './Section9';
import Section10 from './Section10';
import Section11 from './Section11';
import Footer2 from '../../Layout/Footer2';

export default function Home() {
  return (
    <div style={{fontFamily:'Poppins'}}>
      <Header/>
      <div>
        <Section1/>
        <Section2/>
        <Section3/>
        <Section4/>
        <Section5/>
        <Section6/>
        <Section7/>
        <Section8/>
        <Section9/>
        <Section10/>
        <Section11/>
      </div>
      <Footer2/>
    </div>
  )
}
