using System.ComponentModel.DataAnnotations.Schema;

namespace Compute.Api.Entities;

[Table("payments")]
public class Payment
{
    [Column("id")]
    public long Id { get; set; }

    [Column("order_id")]
    public long OrderId { get; set; }

    [Column("vendor_tx_code")]
    public string VendorTxCode { get; set; } = null!;

    [Column("provider_transaction_id")]
    public string? ProviderTransactionId { get; set; }

    [Column("amount")]
    public decimal Amount { get; set; }

    [Column("currency")]
    public string Currency { get; set; } = "GBP";

    [Column("status")]
    public string Status { get; set; } = "pending";

    [Column("status_detail")]
    public string? StatusDetail { get; set; }

    [Column("raw_response", TypeName = "jsonb")]
    public string? RawResponse { get; set; }

    [Column("created_at")]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public DateTime CreatedAt { get; set; }

    [Column("updated_at")]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public DateTime UpdatedAt { get; set; }

    public Order Order { get; set; } = null!;
}
