"""Download the Batumi part of Overture Maps (ODbL / CDLA) as local parquet files."""
import os, sys, concurrent.futures as cf
import pyarrow as pa, pyarrow.parquet as pq, pyarrow.compute as pc
from pyarrow import fs
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from place import RELEASE as REL, W, S, E, N
ROOT = f"overturemaps-us-west-2/release/{REL}"
OUT = os.path.join(os.path.dirname(__file__), "..", "data")
s3 = fs.S3FileSystem(anonymous=True, region="us-west-2",
    proxy_options=os.environ.get("HTTPS_PROXY"), tls_ca_file_path=os.environ.get("SSL_CERT_FILE") or __import__("certifi").where())

def groups(md):
    names = [md.schema.column(i).path for i in range(md.num_columns)]
    ix = {k: names.index("bbox." + k) for k in ("xmin", "xmax", "ymin", "ymax")}
    out = []
    for g in range(md.num_row_groups):
        st = {k: md.row_group(g).column(i).statistics for k, i in ix.items()}
        if any(v is None or not v.has_min_max for v in st.values()): out.append(g); continue
        if st["xmin"].min <= E and st["xmax"].max >= W and st["ymin"].min <= N and st["ymax"].max >= S: out.append(g)
    return out

def one(path):
    for t in range(4):
        try:
            f = pq.ParquetFile(s3.open_input_file(path), pre_buffer=True)
            gs = groups(f.metadata)
            if not gs: return None
            tb = f.read_row_groups(gs)
            b = tb["bbox"].combine_chunks()
            m = pc.and_(pc.and_(pc.less_equal(b.field("xmin"), E), pc.greater_equal(b.field("xmax"), W)),
                        pc.and_(pc.less_equal(b.field("ymin"), N), pc.greater_equal(b.field("ymax"), S)))
            return tb.filter(m)
        except Exception as e:
            err = e
    raise err

for spec in sys.argv[1:]:
    theme, typ = spec.split("/")
    files = [i.path for i in s3.get_file_info(fs.FileSelector(f"{ROOT}/theme={theme}/type={typ}"))]
    with cf.ThreadPoolExecutor(8) as ex: parts = [t for t in ex.map(one, files) if t is not None and t.num_rows]
    t = pa.concat_tables(parts)
    t = t.drop_columns([c for c in ("emails", "phones", "socials", "websites") if c in t.column_names])   # contacts of strangers: not needed, not kept
    pq.write_table(t, f"{OUT}/{typ}.parquet")
    print(typ, len(files), "files", t.num_rows, "rows", flush=True)
