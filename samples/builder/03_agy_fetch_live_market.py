#!/usr/bin/env python3
"""Live macro FX and enterprise AI news collector for Track 4 dashboard labs.

Collects:
1) Live FX rates (USD/KRW, EUR/KRW, JPY(100)/KRW plus USD-base rates) from Frankfurter API
2) Latest 5 Korean Google News RSS headlines for a configurable keyword

Each source runs inside its own try/except block with a 3-second timeout,
HTTPS-only redirect enforcement, bounded response size, hardened XML parsing,
and standard TLS verification (respecting SSL_CERT_FILE). Pass --offline to
return deterministic fallback JSON without network access.
"""
import argparse
import json
import os
import ssl
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
import xml.parsers.expat
from datetime import datetime, timezone

MAX_RESPONSE_BYTES = 1024 * 1024  # 1 MiB

FALLBACK_FX = {
    "base": "USD",
    "usd_krw": 1392.50,
    "usd_eur": 0.9240,
    "usd_jpy": 153.10,
    "eur_krw": 1507.03,
    "jpy100_krw": 909.54,
    "date": "2026-12-10",
}

FALLBACK_NEWS = [
    {
        "title": "글로벌 스마트 빌딩 AIoT 시장, 에너지 절감 규제 강화로 연평균 18% 성장 전망",
        "pubDate": "Thu, 10 Dec 2026 09:00:00 GMT",
        "link": "https://news.google.com",
    },
    {
        "title": "엔터프라이즈 자율주행 로봇(AMR) 구독형 DaaS 모델, 제조·오피스 도입 확대",
        "pubDate": "Wed, 09 Dec 2026 08:30:00 GMT",
        "link": "https://news.google.com",
    },
    {
        "title": "유럽 건물에너지효율지침(EPBD) 시행 앞두고 AI 공조(HVAC) 제어 솔루션 수요 증가",
        "pubDate": "Tue, 08 Dec 2026 11:00:00 GMT",
        "link": "https://news.google.com",
    },
    {
        "title": "3D 디지털트윈 기반 스마트 오피스 통합 관제, 운영 비용 22% 절감 사례 공개",
        "pubDate": "Mon, 07 Dec 2026 14:15:00 GMT",
        "link": "https://news.google.com",
    },
    {
        "title": "기업용 생성형 AI 에이전트, 워크플로우 승인 자동화로 주간 보고 시간 단축",
        "pubDate": "Sun, 06 Dec 2026 10:00:00 GMT",
        "link": "https://news.google.com",
    },
]


class _HttpsOnlyRedirectHandler(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if urllib.parse.urlparse(newurl).scheme != "https":
            raise ValueError(f"Blocked non-HTTPS redirect: {newurl}")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def _build_ssl_context() -> ssl.SSLContext:
    cafile = os.environ.get("SSL_CERT_FILE")
    if cafile and os.path.exists(cafile):
        return ssl.create_default_context(cafile=cafile)
    return ssl.create_default_context()


def _http_get(url: str, timeout: float = 3.0) -> bytes:
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme != "https" or not parsed.netloc:
        raise ValueError(f"Only https URLs with a valid host are permitted: {url}")
    opener = urllib.request.build_opener(
        urllib.request.HTTPSHandler(context=_build_ssl_context()),
        _HttpsOnlyRedirectHandler(),
    )
    req = urllib.request.Request(url, headers={"User-Agent": "NextTech-Workshop-Fetcher/1.0"})
    with opener.open(req, timeout=timeout) as resp:
        data = resp.read(MAX_RESPONSE_BYTES + 1)
        if len(data) > MAX_RESPONSE_BYTES:
            raise ValueError("Response exceeded maximum allowed size")
        return data


def _parse_safe_xml(raw: bytes) -> ET.Element:
    checker = xml.parsers.expat.ParserCreate()

    def _forbid(*_args):
        raise ValueError("XML DTD/entity declarations are forbidden")

    checker.StartDoctypeDeclHandler = _forbid
    checker.EntityDeclHandler = _forbid
    checker.UnparsedEntityDeclHandler = _forbid
    checker.Parse(raw, True)
    return ET.fromstring(raw)


def _sanitize_http_url(raw_link: str) -> str:
    cleaned = raw_link.strip()
    parsed = urllib.parse.urlparse(cleaned)
    if parsed.scheme in ("http", "https") and parsed.netloc:
        return cleaned
    return ""


def fetch_fx(offline: bool) -> dict:
    if offline:
        return {**FALLBACK_FX, "mode": "fallback"}
    try:
        raw = _http_get("https://api.frankfurter.dev/v1/latest?base=USD&symbols=KRW,EUR,JPY")
        data = json.loads(raw.decode("utf-8"))
        rates = data["rates"]
        usd_krw = float(rates["KRW"])
        usd_eur = float(rates["EUR"])
        usd_jpy = float(rates["JPY"])
        return {
            "base": data.get("base", "USD"),
            "usd_krw": round(usd_krw, 2),
            "usd_eur": round(usd_eur, 4),
            "usd_jpy": round(usd_jpy, 2),
            "eur_krw": round(usd_krw / usd_eur, 2),
            "jpy100_krw": round((usd_krw / usd_jpy) * 100.0, 2),
            "date": data.get("date", ""),
            "mode": "live",
        }
    except Exception as exc:
        print(f"[warn] FX fetch failed, using fallback: {type(exc).__name__}: {exc}", file=sys.stderr)
        return {**FALLBACK_FX, "mode": "fallback"}


def fetch_news(keyword: str, offline: bool) -> dict:
    if offline:
        return {"keyword": keyword, "mode": "fallback", "items": FALLBACK_NEWS}
    try:
        rss_url = (
            "https://news.google.com/rss/search?"
            f"q={urllib.parse.quote(keyword)}&hl=ko&gl=KR&ceid=KR:ko"
        )
        root = _parse_safe_xml(_http_get(rss_url))
        items = []
        for item in root.findall(".//item")[:5]:
            items.append({
                "title": (item.findtext("title") or "").strip(),
                "pubDate": (item.findtext("pubDate") or "").strip(),
                "link": _sanitize_http_url(item.findtext("link") or ""),
            })
        if not items:
            raise ValueError("No RSS items returned")
        return {"keyword": keyword, "mode": "live", "items": items}
    except Exception as exc:
        print(f"[warn] News RSS fetch failed, using fallback: {type(exc).__name__}: {exc}", file=sys.stderr)
        return {"keyword": keyword, "mode": "fallback", "items": FALLBACK_NEWS}


def fetch_live_dashboard_data(keyword: str = "엔터프라이즈 AI 클라우드", offline: bool = False) -> dict:
    fx = fetch_fx(offline=offline)
    news = fetch_news(keyword=keyword, offline=offline)
    return {
        "fetched_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "fx": fx,
        "news": news,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Fetch macro FX and Google News RSS for workshop dashboard.")
    parser.add_argument("--keyword", default="엔터프라이즈 AI 클라우드", help="Google News RSS search keyword")
    parser.add_argument("--offline", action="store_true", help="Return deterministic offline fallback JSON")
    args = parser.parse_args()
    payload = fetch_live_dashboard_data(keyword=args.keyword, offline=args.offline)
    print(json.dumps(payload, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
