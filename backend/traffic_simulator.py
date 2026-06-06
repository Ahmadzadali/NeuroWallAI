"""Synthetic network traffic generator for live demo."""
from __future__ import annotations

import random
from datetime import datetime, timezone

from pydantic import BaseModel

ATTACK_TYPES = [
    "Normal",
    "DoS",
    "Exploits",
    "Generic",
    "Fuzzers",
    "Reconnaissance",
    "Analysis",
    "Backdoor",
    "Shellcode",
    "Worms",
]


def _rand_ip():
    return f"{random.randint(1, 223)}.{random.randint(0, 255)}.{random.randint(0, 255)}.{random.randint(1, 254)}"


def generate_flow_payload(attack_bias: float = 0.35) -> dict:
    """UNSW-NB15 compatible flow dict for /predict."""
    is_attack = random.random() < attack_bias
    if is_attack:
        return {
            "dur": random.uniform(0.000001, 0.001),
            "proto": random.choice(["tcp", "udp"]),
            "service": random.choice(["-", "http", "ftp"]),
            "state": random.choice(["INT", "REQ", "RST"]),
            "spkts": random.randint(500, 12000),
            "dpkts": random.randint(0, 100),
            "sbytes": random.randint(500000, 15000000),
            "dbytes": random.randint(0, 50000),
            "rate": random.uniform(500000, 1000000),
            "sttl": random.randint(0, 64),
            "dttl": random.randint(0, 64),
            "sload": random.uniform(1e6, 5e9),
            "dload": random.uniform(0, 1e6),
            "sloss": random.randint(10, 800),
            "dloss": random.randint(0, 200),
            "sinpkt": random.uniform(0, 5),
            "dinpkt": random.uniform(0, 5),
            "sjit": random.uniform(0, 1),
            "djit": random.uniform(0, 1),
            "swin": random.randint(0, 255),
            "stcpb": 0,
            "dtcpb": 0,
            "dwin": random.randint(0, 255),
            "tcprtt": random.uniform(0, 0.5),
            "synack": random.uniform(0, 0.3),
            "ackdat": random.uniform(0, 0.3),
            "smean": random.randint(40, 1500),
            "dmean": random.randint(0, 500),
            "trans_depth": random.randint(0, 5),
            "response_body_len": random.randint(0, 5000),
            "ct_srv_src": random.randint(1, 100),
            "ct_state_ttl": random.randint(1, 10),
            "ct_dst_ltm": random.randint(1, 50),
            "ct_src_dport_ltm": random.randint(1, 50),
            "ct_dst_sport_ltm": random.randint(1, 50),
            "ct_dst_src_ltm": random.randint(5, 80),
            "is_ftp_login": 0,
            "ct_ftp_cmd": 0,
            "ct_flw_http_mthd": random.randint(0, 5),
            "ct_src_ltm": random.randint(1, 30),
            "ct_srv_dst": random.randint(1, 30),
            "is_sm_ips_ports": 0,
        }
    return {
        "dur": random.uniform(0.001, 2.0),
        "proto": random.choice(["tcp", "udp", "arp"]),
        "service": random.choice(["http", "dns", "ssh", "-", "ssl"]),
        "state": random.choice(["FIN", "CON", "ACC"]),
        "spkts": random.randint(2, 40),
        "dpkts": random.randint(1, 30),
        "sbytes": random.randint(100, 5000),
        "dbytes": random.randint(50, 3000),
        "rate": random.uniform(100, 50000),
        "sttl": random.choice([64, 128, 254]),
        "dttl": random.choice([29, 52, 254]),
        "sload": random.uniform(1000, 2000000),
        "dload": random.uniform(500, 500000),
        "sloss": 0,
        "dloss": 0,
        "sinpkt": random.uniform(5, 50),
        "dinpkt": random.uniform(5, 50),
        "sjit": random.uniform(0, 0.05),
        "djit": random.uniform(0, 0.05),
        "swin": 255,
        "stcpb": 0,
        "dtcpb": 0,
        "dwin": 255,
        "tcprtt": random.uniform(0.01, 0.2),
        "synack": random.uniform(0.01, 0.1),
        "ackdat": random.uniform(0.01, 0.1),
        "smean": random.randint(40, 200),
        "dmean": random.randint(40, 200),
        "trans_depth": 0,
        "response_body_len": random.randint(0, 2000),
        "ct_srv_src": random.randint(1, 5),
        "ct_state_ttl": random.randint(1, 3),
        "ct_dst_ltm": random.randint(1, 5),
        "ct_src_dport_ltm": random.randint(1, 3),
        "ct_dst_sport_ltm": random.randint(1, 3),
        "ct_dst_src_ltm": random.randint(1, 5),
        "is_ftp_login": 0,
        "ct_ftp_cmd": 0,
        "ct_flw_http_mthd": 0,
        "ct_src_ltm": random.randint(1, 3),
        "ct_srv_dst": random.randint(1, 5),
        "is_sm_ips_ports": 0,
    }


class TrafficEvent(BaseModel):
    id: str
    timestamp: str
    src_ip: str
    dst_ip: str
    proto: str
    service: str
    flow: dict
    prediction: dict | None = None


def build_traffic_event(flow: dict | None = None, prediction: dict | None = None) -> TrafficEvent:
    flow = flow or generate_flow_payload()
    return TrafficEvent(
        id=f"flow-{datetime.now(timezone.utc).timestamp():.0f}-{random.randint(1000, 9999)}",
        timestamp=datetime.now(timezone.utc).isoformat(),
        src_ip=_rand_ip(),
        dst_ip=_rand_ip(),
        proto=flow.get("proto", "tcp"),
        service=flow.get("service", "-"),
        flow=flow,
        prediction=prediction,
    )
