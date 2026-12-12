"""
Interactive Graph Visualizer for Streamlit using PyVis and Plotly.
"""
import tempfile
import os
import networkx as nx
import plotly.graph_objects as go
from pyvis.network import Network
from typing import Optional, Dict, Any

from core.config import ENTITY_COLORS

def render_pyvis_network(G: nx.Graph, height: str = "600px", width: str = "100%", 
                         physics: bool = True, dark_mode: bool = True) -> str:
    """
    Generate an interactive PyVis HTML string for embedding inside Streamlit.
    """
    if len(G) == 0:
        return "<div style='color: white; text-align: center; padding: 40px;'>No graph nodes available for this selection.</div>"

    bg_color = "#0E1117" if dark_mode else "#FFFFFF"
    font_color = "#FFFFFF" if dark_mode else "#000000"

    net = Network(height=height, width=width, bgcolor=bg_color, font_color=font_color, notebook=False)
    
    # Configure physics for smooth layout
    options = {
        "nodes": {
            "borderWidth": 2,
            "borderWidthSelected": 4,
            "font": {"size": 13, "color": font_color, "face": "Helvetica"}
        },
        "edges": {
            "color": {"inherit": False, "opacity": 0.6},
            "smooth": {"type": "continuous"}
        },
        "physics": {
            "forceAtlas2Based": {
                "gravitationalConstant": -50,
                "centralGravity": 0.01,
                "springLength": 100,
                "springConstant": 0.08
            },
            "maxVelocity": 50,
            "solver": "forceAtlas2Based",
            "timestep": 0.35,
            "stabilization": {"iterations": 150}
        },
        "interaction": {
            "hover": True,
            "tooltipDelay": 150,
            "navigationButtons": True,
            "zoomView": True
        }
    }
    import json
    net.set_options(json.dumps(options))

    # Add nodes with custom attributes
    for node, attrs in G.nodes(data=True):
        entity_type = attrs.get("entity_type", "customer")
        label = attrs.get("label", str(node))
        title = attrs.get("title", f"{entity_type.upper()}: {node}")
        color = attrs.get("color", ENTITY_COLORS.get(entity_type, "#3B82F6"))
        size = attrs.get("size", 14)
        
        # Shape based on entity
        shape = "dot"
        if entity_type == "device":
            shape = "square"
        elif entity_type == "merchant":
            shape = "triangle"
        elif entity_type == "ip":
            shape = "diamond"
        elif entity_type == "card":
            shape = "star"

        net.add_node(
            node,
            label=label,
            title=title,
            color=color,
            size=size,
            shape=shape
        )

    # Add edges
    for u, v, attrs in G.edges(data=True):
        rel = attrs.get("relation", "CONNECTED_TO")
        color = attrs.get("color", "#4B5563")
        weight = attrs.get("weight", 1)
        net.add_edge(u, v, title=f"Relation: {rel} (count: {weight})", color=color, width=min(6, 1 + weight * 0.5))

    # Export to HTML string
    with tempfile.NamedTemporaryFile(delete=False, suffix=".html") as tmp_file:
        tmp_path = tmp_file.name

    try:
        net.save_graph(tmp_path)
        with open(tmp_path, "r", encoding="utf-8") as f:
            html_content = f.read()
    finally:
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except Exception:
                pass

    return html_content

def render_plotly_network(G: nx.Graph, title: str = "Fraud Network Topology") -> go.Figure:
    """
    High-performance Plotly 2D Network visualization.
    """
    if len(G) == 0:
        fig = go.Figure()
        fig.update_layout(title="No graph data available", template="plotly_dark")
        return fig

    pos = nx.spring_layout(G, seed=42, k=0.35)

    edge_x = []
    edge_y = []
    for edge in G.edges():
        x0, y0 = pos[edge[0]]
        x1, y1 = pos[edge[1]]
        edge_x.extend([x0, x1, None])
        edge_y.extend([y0, y1, None])

    edge_trace = go.Scatter(
        x=edge_x, y=edge_y,
        line=dict(width=1.2, color='#475569'),
        hoverinfo='none',
        mode='lines'
    )

    node_x = []
    node_y = []
    node_text = []
    node_color = []
    node_size = []

    for node in G.nodes():
        x, y = pos[node]
        node_x.append(x)
        node_y.append(y)
        attrs = G.nodes[node]
        etype = attrs.get("entity_type", "customer")
        node_text.append(f"{attrs.get('title', str(node))}")
        node_color.append(attrs.get("color", ENTITY_COLORS.get(etype, "#3B82F6")))
        node_size.append(attrs.get("size", 14) * 1.3)

    node_trace = go.Scatter(
        x=node_x, y=node_y,
        mode='markers+text',
        hoverinfo='text',
        text=[G.nodes[n].get("label", str(n)) for n in G.nodes()],
        textposition="top center",
        hovertext=node_text,
        marker=dict(
            color=node_color,
            size=node_size,
            line=dict(width=2, color='#1E222D')
        )
    )

    fig = go.Figure(
        data=[edge_trace, node_trace],
        layout=go.Layout(
            title=dict(text=title, font=dict(color='#FFFFFF', size=16)),
            showlegend=False,
            hovermode='closest',
            margin=dict(b=20, l=20, r=20, t=40),
            paper_bgcolor='#0E1117',
            plot_bgcolor='#0E1117',
            xaxis=dict(showgrid=False, zeroline=False, showticklabels=False),
            yaxis=dict(showgrid=False, zeroline=False, showticklabels=False),
            height=550
        )
    )
    return fig
