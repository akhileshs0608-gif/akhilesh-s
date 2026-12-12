import React, { useEffect, useState } from "react";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import { defaultLayoutPlugin } from "@react-pdf-viewer/default-layout";
import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";

const PdfViewer = () => {
    const [fileUrl, setFileUrl] = useState(null);

    useEffect(() => {
        const fetchPdf = async () => {
            const query = new URLSearchParams(window.location.search);
            const file = query.get("file");
            const token = localStorage.getItem("token");

            const response = await fetch(file, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            setFileUrl(url);
        };

        fetchPdf();
    }, []);

    const defaultLayout = defaultLayoutPlugin();

    return (
        <div style={{ height: "90vh" }}>
            {fileUrl ? (
                <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.4.120/build/pdf.worker.min.js">
                    <Viewer fileUrl={fileUrl} plugins={[defaultLayout]} />
                </Worker>
            ) : (
                <p>Loading PDF...</p>
            )}
        </div>
    );
};

export default PdfViewer;
