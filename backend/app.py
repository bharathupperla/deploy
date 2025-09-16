from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import yfinance as yf
from datetime import datetime, timedelta
import calendar
import requests
from collections import Counter
from io import StringIO
import os

app = Flask(__name__)

# ---------------------------
# CORS SETUP
# ---------------------------
# Allow only your frontend in production, fallback to localhost for dev
FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:5173")
CORS(app, resources={r"/api/*": {"origins": [FRONTEND_URL]}})

# ---------------------------
# FETCH TICKERS
# ---------------------------
def fetch_sp500_tickers():
    url = "https://en.wikipedia.org/wiki/List_of_S%26P_500_companies"
    headers = {"User-Agent": "Mozilla/5.0"}
    response = requests.get(url, headers=headers)
    response.raise_for_status()
    tables = pd.read_html(StringIO(response.text))  # ✅ Future-proof
    df = tables[0]
    return df['Symbol'].tolist()

def clean_ticker(ticker: str) -> str:
    return ticker.replace(".", "-")

TICKERS = [clean_ticker(t) for t in fetch_sp500_tickers()]

# ---------------------------
# CONFIG
# ---------------------------
ROLL_DAYS_6M = 126
LOOKBACK_YEARS = 5   # ✅ Reduced from 6 → enough for 200-week SMA

# ---------------------------
# GLOBAL CACHE
# ---------------------------
PX_CACHE = None
TICKER_DFS_CACHE = {}

def get_price_data(start_date, end_date):
    global PX_CACHE
    if PX_CACHE is None:
        print("Downloading price data (first run may take time)...")
        PX_CACHE = yf.download(
            TICKERS,
            start=(start_date - timedelta(days=LOOKBACK_YEARS * 365)).strftime("%Y-%m-%d"),
            end=(end_date + timedelta(days=1)).strftime("%Y-%m-%d"),
            auto_adjust=True,
            group_by="ticker",
            threads=True,
            progress=False
        )
        print("Price data downloaded and cached.")
    return PX_CACHE

def to_weekly_sma(series_close, window_weeks=200):
    wk = series_close.resample("W-FRI").last().dropna()
    sma_wk = wk.rolling(window_weeks, min_periods=window_weeks).mean()
    sma_wk_daily = sma_wk.reindex(series_close.resample("D").asfreq().index, method="ffill")
    sma_wk_daily = sma_wk_daily.reindex(series_close.index, method="ffill")
    return sma_wk_daily

def get_ticker_dfs(px):
    """Precompute SMA columns for all tickers once and cache results."""
    global TICKER_DFS_CACHE
    if TICKER_DFS_CACHE:
        return TICKER_DFS_CACHE

    for t in TICKERS:
        try:
            if isinstance(px.columns, pd.MultiIndex):
                if t not in px.columns.get_level_values(0):
                    continue
                df = px[t].dropna()
            else:
                df = px.dropna()

            if df.empty or "Close" not in df.columns:
                continue
            if len(df) < 250:
                continue

            df = df.sort_index()

            # ✅ Compute all SMAs ONCE
            df["sma200d"] = df["Close"].rolling(200, min_periods=200).mean()

            # Compute weekly closes once and reuse
            weekly = df["Close"].resample("W-FRI").last().dropna()
            df["sma50w"]  = weekly.rolling(50, min_periods=50).mean().reindex(df.index, method="ffill")
            df["sma100w"] = weekly.rolling(100, min_periods=100).mean().reindex(df.index, method="ffill")
            df["sma200w"] = weekly.rolling(200, min_periods=200).mean().reindex(df.index, method="ffill")

            TICKER_DFS_CACHE[t] = df
        except Exception as e:
            print(f"Skipping {t}: {e}")

    print(f"Precomputed SMA columns for {len(TICKER_DFS_CACHE)} tickers.")
    return TICKER_DFS_CACHE

@app.route("/api/analyze", methods=["GET"])
def analyze():
    try:
        # ✅ Get query params
        month_year = request.args.get("month_year")
        band_pct = request.args.get("band_pct", default=None, type=float)
        up_pct = request.args.get("up_pct", default=None, type=float)

        if not month_year:
            return jsonify({"error": "Missing month_year parameter. Use format MM/YYYY."}), 400

        if band_pct is None:
            band_pct = 0.05  # 5%
        if up_pct is None:
            up_pct = 0.10  # 10%

        if band_pct > 1:
            band_pct = band_pct / 100
        if up_pct > 1:
            up_pct = up_pct / 100

        try:
            month, year = map(int, month_year.split("/"))
        except ValueError:
            return jsonify({"error": "Invalid month_year format. Use MM/YYYY."}), 400

        start_date = datetime(year, month, 1).date()
        last_day = calendar.monthrange(year, month)[1]
        end_date = datetime(year, month, last_day).date()

        # ✅ Use cached data + precomputed SMA columns
        px = get_price_data(start_date, end_date)
        ticker_dfs = get_ticker_dfs(px)

        if isinstance(px.columns, pd.MultiIndex):
            sample_ticker = px.columns.levels[0][0]
            all_dates = px[sample_ticker].index
        else:
            all_dates = px.index

        month_trading_days = all_dates[(all_dates.date >= start_date) & (all_dates.date <= end_date)]
        if len(month_trading_days) == 0:
            return jsonify({"error": "No trading days found for this month."}), 404

        signal_counter = Counter()

        # ✅ Main loop — lighter now
        for formation_date in month_trading_days.date:
            for t, df in ticker_dfs.items():
                if pd.Timestamp(formation_date) not in df.index:
                    continue

                prev_close = df.at[pd.Timestamp(formation_date), "Close"]
                if prev_close <= 50:
                    continue
                sma200d = df.at[pd.Timestamp(formation_date), "sma200d"]
                sma50w  = df.at[pd.Timestamp(formation_date), "sma50w"]
                sma100w = df.at[pd.Timestamp(formation_date), "sma100w"]
                sma200w = df.at[pd.Timestamp(formation_date), "sma200w"]

                cond_band200d = pd.notna(sma200d) and abs(prev_close - sma200d) / sma200d <= band_pct

                if len(df) > ROLL_DAYS_6M:
                    price_6m_ago = df["Close"].iloc[-ROLL_DAYS_6M]
                else:
                    price_6m_ago = np.nan
                cond_6m = pd.notna(price_6m_ago) and prev_close >= (1 + up_pct) * price_6m_ago

                cond_weekly = (
                    (pd.notna(sma50w)  and prev_close >= (1 + up_pct) * sma50w) or
                    (pd.notna(sma100w) and prev_close >= (1 + up_pct) * sma100w) or
                    (pd.notna(sma200w) and prev_close >= (1 + up_pct) * sma200w)
                )

                if cond_band200d and cond_6m and cond_weekly:
                    signal_counter[t] += 1

        summary = sorted(
            [{"ticker": t, "count": c} for t, c in signal_counter.items()],
            key=lambda x: (-x["count"], x["ticker"])
        )

        return jsonify({
            "month": f"{month:02d}/{year}",
            "band_pct_used": band_pct,
            "up_pct_used": up_pct,
            "total_days": len(month_trading_days),
            "summary": summary
        })

    except Exception as e:
        print(f"Backend error: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5017))  # ✅ Render provides PORT
    debug = os.environ.get("FLASK_DEBUG", "False").lower() in ("1", "true", "yes")
    app.run(host="0.0.0.0", port=port, debug=debug)
