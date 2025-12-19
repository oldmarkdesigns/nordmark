import { useEffect, useRef } from 'react';
import { MarketEngine } from '../lib/marketEngine';
import { useMarketData, useNews } from '../store/useStore';
import type { NewsItem } from '../types';

// Static news articles with report-style content
const STATIC_NEWS: Omit<NewsItem, 'id' | 'timestamp'>[] = [
  {
    headline: 'Volvo Group Announces Strategic Partnership with Chinese EV Manufacturer',
    summary: 'Volvo Group has entered into a strategic partnership with a leading Chinese electric vehicle manufacturer to accelerate its electrification roadmap.',
    content: `Volvo Group (VOLV-B.ST) today announced a landmark strategic partnership with one of China's premier electric vehicle manufacturers, marking a significant step in the company's ambitious electrification strategy. The partnership, valued at approximately 2.5 billion SEK, will focus on joint development of next-generation electric commercial vehicles and battery technology.\n\nThe collaboration is expected to accelerate Volvo's timeline for achieving carbon neutrality in its commercial vehicle segment by 2030. Under the agreement, both companies will share research and development resources, with Volvo gaining access to advanced battery cell technology and manufacturing processes.\n\nIndustry analysts have welcomed the move, noting that it positions Volvo competitively in the rapidly evolving electric commercial vehicle market. The partnership also opens new market opportunities in Asia, where demand for sustainable transportation solutions is growing rapidly. Volvo's CEO stated that this partnership represents a "transformative moment" for the company's sustainability goals.`,
    symbol: 'VOLV-B.ST',
    severity: 'info',
  },
  {
    headline: 'Ericsson Secures Major 5G Network Contract in Southeast Asia',
    summary: 'Ericsson has been awarded a multi-year contract to deploy 5G infrastructure across multiple Southeast Asian markets.',
    content: `Ericsson (ERICSSON.ST) has secured a significant 5G network deployment contract worth approximately 8.5 billion SEK over five years with a leading telecommunications operator in Southeast Asia. The contract covers the deployment of Ericsson's latest 5G radio access network equipment across urban and rural areas in three countries.\n\nThe agreement represents one of the largest 5G infrastructure deals in the region and underscores Ericsson's strong position in the global telecommunications equipment market. The deployment will utilize Ericsson's energy-efficient 5G technology, which reduces power consumption by up to 30% compared to previous generations.\n\nThis contract is expected to contribute meaningfully to Ericsson's revenue growth in the Asia-Pacific region, which has become a key growth market for the company. The deal also includes ongoing network optimization and maintenance services, providing a stable revenue stream beyond the initial deployment phase. Ericsson's management expressed confidence that this partnership will serve as a model for future 5G deployments in emerging markets.`,
    symbol: 'ERICSSON.ST',
    severity: 'info',
  },
  {
    headline: 'AstraZeneca Reports Strong Q3 Results, Raises Full-Year Guidance',
    summary: 'AstraZeneca exceeded analyst expectations with robust third-quarter earnings, driven by strong performance in oncology and cardiovascular segments.',
    content: `AstraZeneca (AZN.ST) reported exceptional third-quarter results that surpassed analyst expectations across key financial metrics. Revenue increased by 18% year-over-year to 12.8 billion SEK, while operating profit rose 24% to 3.2 billion SEK. The company's oncology portfolio, particularly its immunotherapy treatments, showed remarkable growth with sales increasing 35% compared to the same period last year.\n\nManagement raised full-year revenue guidance to between 48-50 billion SEK, up from the previous range of 46-48 billion SEK. The upward revision reflects confidence in the company's product pipeline and strong market demand for its innovative treatments. The cardiovascular segment also performed well, with several key products gaining market share.\n\nAnalysts have responded positively to the results, with several investment firms upgrading their price targets. The company's research and development investments are beginning to yield results, with three new drug approvals expected in the coming quarters. AstraZeneca's CEO highlighted the company's commitment to addressing unmet medical needs while maintaining strong financial discipline.`,
    symbol: 'AZN.ST',
    severity: 'info',
  },
  {
    headline: 'Atlas Copco Completes Acquisition of German Industrial Automation Firm',
    summary: 'Atlas Copco has successfully completed the acquisition of a specialized German industrial automation company, expanding its presence in smart manufacturing solutions.',
    content: `Atlas Copco (ATCO-A.ST) has finalized the acquisition of a leading German industrial automation company for 1.8 billion SEK. The acquisition strengthens Atlas Copco's position in the rapidly growing smart manufacturing and Industry 4.0 markets. The German company brings advanced robotics and AI-driven automation solutions that complement Atlas Copco's existing product portfolio.\n\nThe integration is expected to generate significant synergies, with projected cost savings of approximately 150 million SEK annually within three years. The acquisition also provides Atlas Copco with access to new customer segments in the automotive and electronics manufacturing industries.\n\nMarket analysts view this acquisition as strategically sound, noting that it aligns with Atlas Copco's focus on high-growth, technology-driven segments. The German company's strong R&D capabilities and established customer relationships in Central Europe are expected to accelerate Atlas Copco's innovation pipeline. The transaction is expected to be accretive to earnings per share within the first full year of ownership.`,
    symbol: 'ATCO-A.ST',
    severity: 'info',
  },
  {
    headline: 'Swedbank Reports Record Net Interest Income in Q3',
    summary: 'Swedbank achieved record net interest income in the third quarter, driven by favorable interest rate environment and strong loan growth.',
    content: `Swedbank (SWED-A.ST) reported record net interest income of 6.2 billion SEK in the third quarter, representing a 22% increase compared to the same period last year. The strong performance was driven by the favorable interest rate environment and robust loan growth across both corporate and retail segments. Total lending increased by 8% year-over-year, with particularly strong growth in mortgage lending.\n\nThe bank's asset quality remained strong, with non-performing loans declining to 0.3% of total loans, one of the lowest levels in the Nordic banking sector. Swedbank's cost-to-income ratio improved to 48%, reflecting operational efficiency gains from digital transformation initiatives.\n\nManagement highlighted the bank's continued focus on sustainable finance, with green lending now representing 15% of the total loan portfolio. The bank also announced plans to expand its digital banking services, with investments in AI-powered customer service solutions. Analysts praised the bank's disciplined approach to growth and its strong capital position, which provides flexibility for future strategic initiatives.`,
    symbol: 'SWED-A.ST',
    severity: 'info',
  },
  {
    headline: 'Sandvik Launches Next-Generation Mining Equipment with AI Capabilities',
    summary: 'Sandvik has unveiled its latest autonomous mining equipment featuring advanced AI technology for improved safety and efficiency.',
    content: `Sandvik (SAND.ST) has launched a revolutionary line of autonomous mining equipment equipped with advanced artificial intelligence capabilities. The new product line, developed over three years with an investment of 1.2 billion SEK, represents a significant leap forward in mining automation technology. The equipment features machine learning algorithms that optimize drilling patterns, reduce energy consumption, and enhance safety through predictive maintenance.\n\nInitial customer feedback has been overwhelmingly positive, with early adopters reporting productivity improvements of up to 25% and significant reductions in operational costs. The AI system continuously learns from operational data, becoming more efficient over time. Safety improvements are also notable, with autonomous operation reducing the need for personnel in hazardous mining environments.\n\nThe launch positions Sandvik at the forefront of the digital transformation in the mining industry. The company has already secured pre-orders worth over 3.5 billion SEK from major mining companies worldwide. Sandvik's CEO emphasized that this innovation represents the company's commitment to sustainable mining practices, as the equipment significantly reduces environmental impact through optimized resource utilization.`,
    symbol: 'SAND.ST',
    severity: 'info',
  },
  {
    headline: 'H&M Group Announces Ambitious Sustainability Initiative',
    summary: 'H&M Group has committed to achieving 100% circular and renewable materials by 2030, backed by a 5 billion SEK investment fund.',
    content: `H&M Group (HM-B.ST) has announced a comprehensive sustainability initiative that commits the company to using 100% circular and renewable materials by 2030. The initiative is supported by a newly established 5 billion SEK investment fund dedicated to sustainable fashion innovation. This represents one of the most ambitious sustainability commitments in the global fashion retail industry.\n\nThe program includes partnerships with textile recycling technology companies, investments in sustainable material research, and the development of new circular business models. H&M plans to launch a clothing rental service and expand its garment collection and recycling program to all markets. The company has also committed to achieving carbon neutrality across its entire supply chain by 2040.\n\nEnvironmental groups have welcomed the initiative, though some have called for more immediate action. H&M's CEO stated that sustainability is not just a corporate responsibility but a business imperative, as consumer demand for sustainable fashion continues to grow. The initiative is expected to create new revenue streams while reducing the company's environmental footprint. Analysts note that this positions H&M as a leader in sustainable fashion, potentially attracting ESG-focused investors.`,
    symbol: 'HM-B.ST',
    severity: 'info',
  },
  {
    headline: 'ABB Wins Major Order for Offshore Wind Farm Grid Connection',
    summary: 'ABB has secured a contract to provide grid connection solutions for a large-scale offshore wind farm project in the North Sea.',
    content: `ABB (ABB.ST) has been awarded a major contract worth 2.3 billion SEK to supply grid connection technology for a 1.2 GW offshore wind farm in the North Sea. The contract includes the design, supply, and installation of high-voltage direct current (HVDC) transmission systems that will connect the wind farm to the onshore grid. This represents one of the largest offshore wind grid connection projects in Europe.\n\nThe project is part of a broader initiative to expand renewable energy capacity in the North Sea region. ABB's HVDC technology enables efficient transmission of power over long distances with minimal losses, making it ideal for offshore wind applications. The system will also include advanced grid stabilization features to ensure reliable power delivery.\n\nThis contract strengthens ABB's position as a leading provider of power grid solutions for renewable energy projects. The company's expertise in HVDC technology has made it a preferred partner for major offshore wind developments. The project is expected to be completed over the next three years, providing a steady revenue stream for ABB's Power Grids division. Industry experts note that this contract reflects the growing importance of offshore wind in Europe's energy transition strategy.`,
    symbol: 'ABB.ST',
    severity: 'info',
  },
  {
    headline: 'Nordea Bank Expands Digital Banking Platform with New Features',
    summary: 'Nordea has launched an enhanced digital banking platform with AI-powered financial planning tools and expanded investment services.',
    content: `Nordea Bank (NDA-SE.ST) has unveiled a significantly enhanced digital banking platform featuring advanced AI-powered financial planning tools and expanded investment services. The platform upgrade, developed with an investment of 800 million SEK, represents the bank's largest digital transformation initiative to date. New features include personalized investment recommendations based on AI analysis, automated savings plans, and comprehensive financial health dashboards.\n\nEarly user adoption has been strong, with over 200,000 customers migrating to the new platform within the first month of launch. Customer satisfaction scores have improved by 18%, and the bank has seen a 35% increase in digital investment transactions. The AI-powered tools have been particularly well-received, helping customers make more informed financial decisions.\n\nThe platform expansion is part of Nordea's broader strategy to become a leading digital bank in the Nordic region. The bank has invested heavily in technology infrastructure and has partnered with fintech companies to enhance its service offerings. Management expects the digital transformation to improve operational efficiency and reduce costs while providing customers with a superior banking experience. Analysts view this as a positive development that positions Nordea competitively in an increasingly digital banking landscape.`,
    symbol: 'NDA-SE.ST',
    severity: 'info',
  },
  {
    headline: 'Boliden Reports Strong Production Results, Expands Mining Operations',
    summary: 'Boliden has reported record production volumes and announced plans to expand mining operations at key sites in Sweden and Finland.',
    content: `Boliden (BOL.ST) has reported record production volumes across its mining operations, with copper production increasing by 12% and zinc production by 8% compared to the previous year. The strong performance has been driven by operational improvements, favorable ore grades, and successful ramp-up of production at the company's expanded facilities. Boliden has also announced a 1.5 billion SEK investment to further expand mining operations at its key sites in Sweden and Finland.\n\nThe expansion projects are expected to increase annual production capacity by approximately 15% over the next three years. The investments focus on both expanding existing mines and developing new mining areas with high-grade ore deposits. Boliden's management emphasized the company's commitment to sustainable mining practices, with all expansion projects designed to minimize environmental impact.\n\nMarket conditions for base metals remain favorable, with strong demand from the construction and manufacturing sectors. Boliden's strong operational performance and expansion plans position the company well to capitalize on favorable market conditions. The company's focus on operational efficiency and cost management has resulted in improved margins, with operating profit increasing by 18% year-over-year. Analysts have raised their price targets following the announcement, citing Boliden's strong execution and favorable market outlook.`,
    symbol: 'BOL.ST',
    severity: 'info',
  },
];

export function useMarketEngine() {
  const engineRef = useRef<MarketEngine | null>(null);
  const { updatePrices, updateOrderBooks, addTrades } = useMarketData();
  const { news, addNews } = useNews();
  const newsInitialized = useRef(false);

  useEffect(() => {
    const engine = new MarketEngine();
    engineRef.current = engine;

    // Initialize static news only once
    if (!newsInitialized.current && news.length === 0) {
      STATIC_NEWS.forEach((newsItem, index) => {
        addNews({
          ...newsItem,
          timestamp: Date.now() - (STATIC_NEWS.length - index) * 24 * 60 * 60 * 1000, // Spread over last week
        } as any);
      });
      newsInitialized.current = true;
    }

    engine.start(({ priceUpdates, orderBooks, trades }) => {
      updatePrices(priceUpdates);
      updateOrderBooks(orderBooks);
      addTrades(trades);
    });

    return () => {
      engine.stop();
    };
  }, [updatePrices, updateOrderBooks, addTrades, addNews, news.length]);

  return engineRef.current;
}

